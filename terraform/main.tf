terraform {
  required_providers {
    scaleway = {
      source = "scaleway/scaleway"
    }
  }
  required_version = ">= 0.13"
}

provider "scaleway" {
  zone   = "fr-par-2"
  region = "fr-par"
  access_key = "SUPPRIME"
  secret_key = "SUPPRIME"
}

variable "project_id" {
  type        = string
  default  = "SUPPRIME"
}

variable "vm_name_pfx" {
  description = "VM Names"
  default     = "nextcloud-server-"
  type        = string
}

variable "db_name_pfx" {
  description = "DB Names"
  default     = "nextcloud-db-"
  type        = string
}

variable "vm_count" {
  description = "Number of Virtual Machines"
  default     = 3
  type        = string
}

resource "scaleway_instance_ip" "ip" {
  project_id = var.project_id
  count = var.vm_count
}

data "scaleway_instance_image" "nextcloud_s" {
  project_id = var.project_id
  image_id = "SUPPRIME"
}

resource "scaleway_instance_server" "nextcloud-server" {
  count = var.vm_count # Count Value read from variable
  name  = "${var.vm_name_pfx}-${count.index}"
  ip_id = scaleway_instance_ip.ip[count.index].id
  image = data.scaleway_instance_image.nextcloud_s.id
  type  = "DEV1-S"
  security_group_id = scaleway_instance_security_group.web.id
  project_id = var.project_id
}

resource "scaleway_rdb_instance" "nextcloud-db"{
  count = var.vm_count # Count Value read from variable
  project_id = var.project_id
  name           = "${var.db_name_pfx}-${count.index}"
  region         = "fr-par"
  node_type      = "DB-DEV-S"
  engine         = "MySQL-8"
  is_ha_cluster  = false
  disable_backup = false
  user_name      = "nxuser"
  password       = "NXuser123!"
}

resource "scaleway_instance_security_group" "web" {
  name        = "http"
  description = "allow HTTP and HTTPS traffic"
  project_id = var.project_id

  inbound_rule {
    action = "accept"
    port = 80
    ip_range = "0.0.0.0/0"
    protocol = "TCP"
  }

  inbound_rule {
    action = "accept"
    port = 443
    ip_range = "0.0.0.0/0"
    protocol = "TCP"
  }
}