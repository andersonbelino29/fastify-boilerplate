# ⚙️ Auth-starter demo Backend AWS App Runner Deployment Guide

This document provides a comprehensive guide for deploying the **Auth-starter demo Backend** application using **AWS App Runner**. It covers the configuration, permissions, and setup required for a successful deployment. It defines how App Runner will build, run, and manage the backend application, leveraging environment variables and secrets stored in AWS Parameter Store.

---

## 📦 Prerequisites

Before deploying to AWS App Runner, ensure you have:

- AWS Account with appropriate permissions
- AWS CLI configured with necessary credentials
- Node.js 22.x installed locally (matching runtime environment)
- pnpm package manager installed
- Setup AWS APP runner service in AWS

---

## 🔐 Required AWS Permissions

The following AWS permissions are required for deployment:

### IAM Permissions

1. **AWS App Runner Full Access**

   - Required for creating and managing App Runner services
   - Policy: `arn:aws:iam::aws:policy/AWSAppRunnerFullAccess`

2. **AWS Systems Manager (SSM) Full Access**

   - Required for managing parameters in AWS Parameter Store
   - Policy: `arn:aws:iam::aws:policy/AmazonSSMFullAccess`

3. **Create a permission for App Runner to SSM Access**

   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": [
           "ssm:GetParameter",
           "ssm:GetParameters",
           "ssm:GetParametersByPath",
           "ssm:DescribeParameters"
         ],
         "Resource": ["arn:aws:ssm:*:<account-id>:parameter/*"]
       },
       {
         "Effect": "Allow",
         "Action": [
           "apprunner:CreateService",
           "apprunner:DeleteService",
           "apprunner:DescribeService",
           "apprunner:ListServices",
           "apprunner:UpdateService"
         ],
         "Resource": "*"
       },
       {
         "Effect": "Allow",
         "Action": ["iam:PassRole"],
         "Resource": "arn:aws:iam::<account-id>:role/aws-service-role/apprunner.amazonaws.com/<AWS APP Runner role>"
       }
     ]
   }
   ```

4. Assign the Permission to your developer and deployment user

---

## 🧩 App Runner Configuration (`apprunner.yaml`)

The `apprunner.yaml` [file](../../apprunner.yaml)) defines the complete deployment configuration:

### Runtime Configuration

```yaml
version: 1.0
runtime: nodejs22
```

### Build Configuration

```yaml
build:
  commands:
    pre-build:
      - corepack enable
      - corepack enable pnpm
    build:
      - pnpm install
      - pnpm build
```

### Run Configuration

```yaml
run:
  pre-run:
    - corepack enable
    - corepack enable pnpm
  command: pnpm release-test
```

---

## 🌐 Environment Configuration

### Environment Variables

| Name                    | Value                                                  | Purpose                      |
| ----------------------- | ------------------------------------------------------ | ---------------------------- |
| `PORT`                  | `"8080"`                                               | Application listening port   |
| `ENVIRONMENT`           | `"test"`                                               | Deployment environment       |
| `DEFAULT_EMAIL_FROM`    | `"noreply@rx.com"`                                     | Default sender email address |
| `FRONTEND_APP_HOST_URL` | `""`                                                   | Frontend application URL     |
| `BACKEND_APP_HOST_URL`  | `""`                                                   | Backend application URL      |

### Secrets Management

Secrets are stored in AWS Parameter Store and accessed by App Runner:

| Secret Name        | Parameter Store Key     | Description                         |
| ------------------ | ----------------------- | ----------------------------------- |
| `DATABASE_URL`     | `TEST_DATABASE_URL`     | Database connection URL             |
| `SENDGRID_API_KEY` | `TEST_SENDGRID_API_KEY` | SendGrid API key for email services |
| `JWT_SECRET`       | `TEST_JWT_SECRET`       | JWT authentication secret           |
| `COOKIE_SECRET`    | `TEST_COOKIE_SECRET`    | Session cookie secret               |

---

## 🚀 Deployment Steps

1. **Prepare AWS Environment**

   - Ensure all required IAM permissions are in place
   - Create necessary Parameter Store entries
   - Verify AWS CLI configuration

2. **Configure Parameter Store**

   ```bash
   aws ssm put-parameter \
       --name "TEST_DATABASE_URL" \
       --value "your-database-url" \
       --type "SecureString"
   ```

3. **Deploy to App Runner**
   - Push code to your repository main branch
   - Here is the [CI-CD pipeline](../../.github/workflows/main.yml) deploy the changes on AWS
   - Monitor deployment status in GITHUB and AWS APP Runner service as well

---

## 🔍 Monitoring and Maintenance

- Monitor application logs in AWS CloudWatch
- Set up health checks in App Runner
- Configure auto-scaling as needed
- Regular security updates and maintenance

---

## 🏥 Health Check Configuration

AWS App Runner health checks are configured to ensure the application is running properly. Here are the health check settings we've configured:

### Health Check Endpoint

- **Path**: `/api/v1/health`
- **Protocol**: HTTP
- **Port**: 8080 (matches our application port)

### Health Check Settings

| Setting                 | Value      | Description                                                             |
| ----------------------- | ---------- | ----------------------------------------------------------------------- |
| **Interval**            | 10 seconds | Time between health check requests                                      |
| **Timeout**             | 5 seconds  | Time to wait for a response                                             |
| **Healthy Threshold**   | 2          | Number of consecutive successful checks to consider the service healthy |
| **Unhealthy Threshold** | 3          | Number of consecutive failed checks to consider the service unhealthy   |

### 🔍 Health Check Behavior

- In AWS APP Runner configuration setting, we defined the health check API Path as per this snap: [Health Check Configuration](./app-runner-health-check-config.png)
- If health checks fail, App Runner will attempt to restart the service
- After 2 consecutive failures, the service is marked as unhealthy
- App Runner will continue to monitor and attempt to recover the service
- Health check failures are logged in CloudWatch for monitoring

#### Health Check Response

- API: /api/v1/health
- The health check endpoint returns:

  ```json
  {
    "status": "healthy",
    "timestamp": "2024-03-14T12:00:00Z",
    "version": "1.0.0"
  }
  ```

---

## ��️ Troubleshooting

Common issues and solutions:

1. **Permission Errors**

   - Verify IAM roles and policies
   - Check Parameter Store access permissions

2. **Build Failures**

   - Verify Node.js version compatibility
   - Check build script configurations

3. **Runtime Errors**
   - Review application logs
   - Verify environment variables and secrets

---

## 📞 Support

For deployment issues:

- Contact Dev team on Slack
- Open AWS support ticket
- Check AWS App Runner documentation

---

## 🔄 Continuous Integration/Deployment

- Review this [CI/CD](../../.github/workflows/main.yml) pipeline and [document](./CICD_WORKFLOW.md)

---

## 🔒 Security Best Practices

1. **Parameter Store**

   - Use SecureString for sensitive data
   - Implement least privilege access
   - Regular rotation of secrets

---
