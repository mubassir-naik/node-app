provider "aws" {
  region = "ap-south-1"
}

variable "instance_type" {
  default = "t3.micro"
}

variable "key_name" {
  default = "node-app-key"
}

variable "private_key_path" {
  default = "node-app-key.pem"
}

variable "app_port" {
  default = 3000
}

data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd-gp3/ubuntu-resolute-26.04-amd64-server-*"]
  }
}

data "http" "my_ip" {
  url = "https://checkip.amazonaws.com"
}

resource "aws_security_group" "app_sg" {
  name = "node-app-tf-sg"

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["${chomp(data.http.my_ip.response_body)}/32"]
  }

  ingress {
    from_port   = var.app_port
    to_port     = var.app_port
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_instance" "app_server" {
  ami                    = data.aws_ami.ubuntu.id
  instance_type          = var.instance_type
  key_name               = var.key_name
  vpc_security_group_ids = [aws_security_group.app_sg.id]

  tags = {
    Name = "node-app-terraform"
  }

  # Server ke ready hone ka wait
  provisioner "remote-exec" {
    inline = ["cloud-init status --wait || true"]

    connection {
      type        = "ssh"
      host        = self.public_ip
      user        = "ubuntu"
      private_key = file(var.private_key_path)
    }
  }

  # IP inventory mein likho, phir Ansible chalao
  provisioner "local-exec" {
    command = <<-EOT
      printf '[webservers]\n%s ansible_user=ubuntu ansible_ssh_private_key_file=%s\n' '${self.public_ip}' '${var.private_key_path}' > inventory.ini
      ANSIBLE_HOST_KEY_CHECKING=False ansible-playbook -i inventory.ini -e app_port=${var.app_port} playbook.yml
    EOT
  }
}

output "app_url" {
  value = "http://${aws_instance.app_server.public_ip}:${var.app_port}"
}
