# node-app
for Asnsible Assignment

## How to run
Needs Terraform, Ansible and AWS CLI (configured).
1. Create an EC2 key pair in ap-south-1 and put the .pem file in this folder (chmod 400).
2. terraform init
3. terraform apply -var="key_name=YOUR_KEY" -var="private_key_path=YOUR_KEY.pem"
