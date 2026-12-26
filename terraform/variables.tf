variable "aws_region" {
  type    = string
  default = "ap-south-1" # Mumbai
}

variable "project_name" {
  type    = string
  default = "ems"
}

variable "deployment_mode" {
  type    = string
  default = "development"

  validation {
    condition     = contains(["development", "production"], var.deployment_mode)
    error_message = "Use development or production."
  }
}

# Anything that costs extra is off until you switch it on.
variable "enable_monitoring_server" {
  type    = bool
  default = false
}

variable "enable_jenkins_server" {
  type    = bool
  default = false
}

variable "enable_nat_gateway" {
  type    = bool
  default = false
}

variable "db_multi_az" {
  type    = bool
  default = false
}
