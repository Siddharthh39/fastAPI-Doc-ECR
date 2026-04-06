#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 6 ]]; then
  echo "Usage: $0 <aws-region> <cluster-name> <service-name> <image-uri> <execution-role-arn> <task-role-arn>"
  exit 1
fi

AWS_REGION="$1"
CLUSTER_NAME="$2"
SERVICE_NAME="$3"
IMAGE_URI="$4"
EXECUTION_ROLE_ARN="$5"
TASK_ROLE_ARN="$6"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TEMPLATE_FILE="${ROOT_DIR}/aws/task-definition.template.json"
RENDERED_FILE="${ROOT_DIR}/aws/task-definition.rendered.json"

sed \
  -e "s|__IMAGE_URI__|${IMAGE_URI}|g" \
  -e "s|__ECS_EXECUTION_ROLE_ARN__|${EXECUTION_ROLE_ARN}|g" \
  -e "s|__ECS_TASK_ROLE_ARN__|${TASK_ROLE_ARN}|g" \
  -e "s|__AWS_REGION__|${AWS_REGION}|g" \
  "${TEMPLATE_FILE}" > "${RENDERED_FILE}"

aws logs create-log-group --region "${AWS_REGION}" --log-group-name "/ecs/fastapi-normal-project" >/dev/null 2>&1 || true

TASK_DEFINITION_ARN=$(aws ecs register-task-definition \
  --region "${AWS_REGION}" \
  --cli-input-json "file://${RENDERED_FILE}" \
  --query "taskDefinition.taskDefinitionArn" \
  --output text)

aws ecs update-service \
  --region "${AWS_REGION}" \
  --cluster "${CLUSTER_NAME}" \
  --service "${SERVICE_NAME}" \
  --task-definition "${TASK_DEFINITION_ARN}" \
  --force-new-deployment >/dev/null

echo "Service updated: ${SERVICE_NAME}"
echo "Task definition: ${TASK_DEFINITION_ARN}"
