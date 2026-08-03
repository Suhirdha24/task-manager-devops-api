pipeline {
    agent any

    environment {
        // Docker Hub Credentials & Registry Info
        DOCKER_HUB_CRED_ID = 'dockerhub-credentials'
        DOCKER_IMAGE_NAME  = 'your-dockerhub-username/task-manager-api'
        IMAGE_TAG          = "${BUILD_NUMBER}"
        LATEST_TAG         = "latest"

        // AWS EC2 Deployment Info
        EC2_SSH_CRED_ID    = 'aws-ec2-ssh-key'
        EC2_PUBLIC_IP      = '18.212.45.67'  // Replace with your actual EC2 Public IP
        EC2_USER           = 'ubuntu'
        APP_PORT           = '3000'
        CONTAINER_NAME     = 'task_backend_api'
        MONGODB_URI        = 'mongodb+srv://admin:secretpassword@cluster0.mongodb.net/taskmanager?retryWrites=true&w=majority'
    }

    options {
        timeout(time: 30, unit: 'MINUTES')
        ansiColor('xterm')
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    stages {
        // ==========================================
        // STAGE 1: Checkout Source Code
        // ==========================================
        stage('1. Checkout Source Code') {
            steps {
                echo '📥 Checking out source code from Git repository...'
                checkout scm
            }
        }

        // ==========================================
        // STAGE 2: Install Dependencies
        // ==========================================
        stage('2. Install Dependencies') {
            steps {
                echo '📦 Installing Node.js dependencies using npm ci...'
                sh 'npm ci'
            }
        }

        // ==========================================
        // STAGE 3: Run ESLint
        // ==========================================
        stage('3. Run ESLint') {
            steps {
                echo '🔍 Running ESLint code quality analysis...'
                sh 'npm run lint'
            }
        }

        // ==========================================
        // STAGE 4: Run Unit Tests
        // ==========================================
        stage('4. Run Unit Tests') {
            steps {
                echo '🧪 Executing Jest unit & integration test suites...'
                sh 'npm test'
            }
        }

        // ==========================================
        // STAGES 5 & 6: Generate Code Coverage & Enforce 80% Threshold
        // ==========================================
        stage('5 & 6. Code Coverage & 80% Threshold Check') {
            steps {
                echo '📊 Generating Code Coverage Report & Verifying >80% Threshold...'
                // Jest fails automatically with exit code 1 if coverageThreshold (80%) is not met
                sh 'npm run test:coverage'
            }
            post {
                always {
                    publishHTML(target: [
                        allowMissing: true,
                        alwaysLinkToLastBuild: true,
                        keepAll: true,
                        reportDir: 'coverage/lcov-report',
                        reportFiles: 'index.html',
                        reportName: 'Code Coverage Report'
                    ])
                }
            }
        }

        // ==========================================
        // STAGE 7 & 8: Build & Tag Docker Image
        // ==========================================
        stage('7 & 8. Build & Tag Docker Image') {
            steps {
                echo "🐳 Building Docker image ${DOCKER_IMAGE_NAME}:${IMAGE_TAG}..."
                sh "docker build -t ${DOCKER_IMAGE_NAME}:${IMAGE_TAG} -t ${DOCKER_IMAGE_NAME}:${LATEST_TAG} ."
            }
        }

        // ==========================================
        // STAGE 9: Push Docker Image to Docker Hub
        // ==========================================
        stage('9. Push Docker Image to Registry') {
            steps {
                echo '🚀 Authenticating and pushing Docker image to Docker Hub...'
                withCredentials([usernamePassword(
                    credentialsId: "${DOCKER_HUB_CRED_ID}",
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    sh 'echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin'
                    sh "docker push ${DOCKER_IMAGE_NAME}:${IMAGE_TAG}"
                    sh "docker push ${DOCKER_IMAGE_NAME}:${LATEST_TAG}"
                    sh 'docker logout'
                }
            }
        }

        // ==========================================
        // STAGE 10 to 14: AWS EC2 SSH Deployment
        // ==========================================
        stage('10-14. Deploy to AWS EC2') {
            steps {
                echo "🌐 Connecting to AWS EC2 instance (${EC2_PUBLIC_IP}) and updating container..."
                sshagent([EC2_SSH_CRED_ID]) {
                    sh """
                        ssh -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_PUBLIC_IP} '
                            echo "11. Pulling latest image..."
                            docker pull ${DOCKER_IMAGE_NAME}:${LATEST_TAG}

                            echo "12. Stopping existing container (if running)..."
                            docker stop ${CONTAINER_NAME} || true

                            echo "13. Removing old container (if exists)..."
                            docker rm -f ${CONTAINER_NAME} || true

                            echo "14. Starting new container..."
                            docker run -d \\
                                --name ${CONTAINER_NAME} \\
                                -p ${APP_PORT}:3000 \\
                                -e NODE_ENV=production \\
                                -e MONGODB_URI="${MONGODB_URI}" \\
                                --restart unless-stopped \\
                                ${DOCKER_IMAGE_NAME}:${LATEST_TAG}
                        '
                    """
                }
            }
        }

        // ==========================================
        // STAGE 15: Verify Health Endpoint
        // ==========================================
        stage('15. Verify Health Endpoint') {
            steps {
                echo '🩺 Executing zero-downtime health verification check on EC2 instance...'
                sleep 5 // Allow application initialization
                sh """
                    HEALTH_STATUS=\$(curl -s -o /dev/null -w "%{http_code}" http://${EC2_PUBLIC_IP}:${APP_PORT}/health)
                    if [ "\$HEALTH_STATUS" -eq 200 ]; then
                        echo "✅ Health check PASSED! Status Code: \$HEALTH_STATUS"
                    else
                        echo "❌ Health check FAILED! Status Code: \$HEALTH_STATUS"
                        exit 1
                    fi
                """
            }
        }
    }

    // ==========================================
    // STAGE 16: Post Execution & Notifications
    // ==========================================
    post {
        success {
            echo "🎉 STAGE 16: Pipeline executed successfully! Build #${BUILD_NUMBER} deployed to AWS EC2."
        }
        failure {
            echo "💥 Pipeline FAILED at Build #${BUILD_NUMBER}! Deployment aborted."
        }
        always {
            cleanWs()
        }
    }
}
