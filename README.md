w# FastAPI Normal Project (Docker + ECR + ECS Fargate)

This project gives you a clean starter with:
- FastAPI backend
- Simple frontend served by FastAPI static files
- Docker setup for local and cloud use
- Helper scripts to push to Amazon ECR and deploy to ECS Fargate

## Project structure

- `app/main.py`: FastAPI app + static frontend serving
- `app/api/routes.py`: API endpoints
- `app/static/`: frontend HTML/CSS/JS
- `Dockerfile`: production image build
- `scripts/ecr_push.sh`: build and push image to ECR
- `scripts/register_and_update_ecs.sh`: register task definition + update ECS service
- `aws/task-definition.template.json`: ECS task template

## Run locally without Docker

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

Open http://localhost:8000

## Run locally with Docker

```bash
docker compose up --build
```

Open http://localhost:8000

## API endpoints

- `GET /api/health`
- `GET /api/message`
- `POST /api/echo` with JSON body: `{ "text": "hello" }`

## Push image to ECR

Make scripts executable:

```bash
chmod +x scripts/*.sh
```

Push image:

```bash
./scripts/ecr_push.sh <aws-region> <aws-account-id> <ecr-repo-name> [image-tag]
```

Example:

```bash
./scripts/ecr_push.sh us-east-1 123456789012 fastapi-normal-project v1
```

## Deploy updated image to ECS Fargate service

1. Make sure your ECS cluster/service already exists.
2. Make sure you have these IAM roles:
   - ECS task execution role ARN
   - ECS task role ARN
3. Use the full image URI from ECR in the deploy command.

```bash
./scripts/register_and_update_ecs.sh \
  <aws-region> \
  <ecs-cluster-name> \
  <ecs-service-name> \
  <image-uri> \
  <ecs-execution-role-arn> \
  <ecs-task-role-arn>
```

Example:

```bash
./scripts/register_and_update_ecs.sh \
  us-east-1 \
  my-cluster \
  my-service \
  123456789012.dkr.ecr.us-east-1.amazonaws.com/fastapi-normal-project:v1 \
  arn:aws:iam::123456789012:role/ecsTaskExecutionRole \
  arn:aws:iam::123456789012:role/ecsTaskRole
```

## First-time ECS service creation (one-time)

If you have not created a Fargate service yet, create one from AWS Console (recommended) or AWS CLI.
You need:
- VPC subnets (at least 2)
- Security group allowing inbound to port 8000 (or through ALB)
- ECS cluster

After the service exists, you can keep redeploying with `register_and_update_ecs.sh`.
