# ⚙️ Auth-starter demo Backend CI/CD Pipeline

This document outlines the CI/CD pipeline setup for the **Auth-starter demo Backend** using **GitHub Actions**. The workflow automates linting, building, deploying to AWS App Runner, and sending Slack notifications whenever changes are pushed to the `main` branch.

---

## 📦 CI/CD Workflow Overview

### Trigger

- `main.yml`:
  - **Event**: `push`
  - **Branch**: `main`
  - **Runs**:
    - Shared build workflow (`ci-reusable-build.yml`)
    - Deploys to AWS App Runner using command:
      - `aws apprunner start-deployment --service-arn ${{ secrets.TEST_APP_RUNNER_SERVICE_ARN }}`
    - Sends Slack notification on success or failure
- `ci-non-main-branches.yml`:
  - **Event**: `push`
  - **Branches**: all except `main`
  - **Runs**:
    - Shared build workflow (`ci-reusable-build.yml`)
    - _No deploy or notifications for non-main branches_

---

## 🧩 What Happens When You Push to `main`?

Every time you push to the `main` branch, the **GitHub Actions** workflow triggers and performs the following steps:

1. ⬇️ Checks out the latest code
2. 📦 Installs dependencies using PNPM
3. 🔄 Generates Prisma Client
4. ✅ Lints the code
5. 🏗️ Builds the application
6. 🚀 Deploys to AWS App Runner
7. 📣 Sends a Slack notification with the status

---

## 🔄 CI/CD Workflow Summary

| Step                       | Description                                                |
| -------------------------- | ---------------------------------------------------------- |
| **Checkout**               | Grabs your code from GitHub                                |
| **Install PNPM**           | Ensures we're using a consistent package manager           |
| **Install deps**           | Runs `pnpm install` to install required dependencies       |
| **Generate Prisma Client** | Runs `pnpm prisma generate` to generate Prisma client      |
| **Lint**                   | Runs `pnpm lint` – ensure this step is not skipped locally |
| **Build**                  | Runs `pnpm build` (builds the backend app)                 |
| **Deploy**                 | Deploys to AWS App Runner                                  |
| **Slack Notify**           | Sends a success or failure notification to Slack           |

---

## 🔁 Reusable Workflow Design

To improve maintainability and reduce duplication, the pipeline uses reusable workflows:

| File                                         | Purpose                                                    |
| -------------------------------------------- | ---------------------------------------------------------- |
| `.github/workflows/ci-reusable-build.yml`    | ✅ Common CI logic: install, lint, build steps             |
| `.github/workflows/main.yml`                 | 🚀 Main pipeline: triggers on `main`, deploys and notifies |
| `.github/workflows/ci-non-main-branches.yml` | 🧪 Runs CI steps for all non-main branches                 |
| `.github/workflows/slack-notify.yml`         | 🔔 Sends Slack notifications for CI/CD status              |

---

## 📁 Key Files & Folder Expectations

- ✅ **`.github/workflows/`** → contains all pipeline configuration
- ✅ **`pnpm-lock.yaml`** → ensures consistent installs across environments
- ✅ **`prisma/`** → contains Prisma configuration for database interaction

---

## 🔐 Environment Variables and Secrets

| Key                           | Description                               |
| ----------------------------- | ----------------------------------------- |
| `TEST_AWS_ACCESS_KEY_ID`      | AWS Access Key ID                         |
| `TEST_AWS_SECRET_ACCESS_KEY`  | AWS Secret Access Key                     |
| `TEST_AWS_REGION`             | AWS Region                                |
| `TEST_APP_RUNNER_SERVICE_ARN` | App Runner Service ARN                    |
| `TEST_SLACK_WEBHOOK_URL`      | Slack Webhook URL for CI/CD notifications |

👉 These variables are configured in GitHub Secrets, so you do not need to set them up locally.

---

## 🧑‍💻 As a Developer, You Should:

- ✅ Run `pnpm lint` before committing/pushing
- ✅ Test locally with `pnpm build`
- ✅ Use feature branches for PRs instead of pushing directly to `main`
- ✅ Monitor Slack for CI/CD status updates

---

## 💡 Tips for Success

- Set up your `.env` for development, take reference from `.env.example`

- Check Slack for notifications after pushing — error logs will help you debug if a build or deployment fails.

---

## 📣 Need Help?

- Contact the team via Slack if the CI/CD pipeline is blocking your work.

---
