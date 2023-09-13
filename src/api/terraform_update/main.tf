terraform {
  required_providers {
    scaleway = {
      source = "scaleway/scaleway"
    }
  }
  required_version = ">= 0.13"
}

provider "scaleway" {
  zone       = "fr-par-2"
  region     = "fr-par"
  access_key = "SUPPRIME"
  secret_key = "SUPPRIME"
}

variable "project_id" {
  type        = string
  default     = "SUPPRIME"
}

data "scaleway_instance_image" "nextcloud_s" {
  project_id  = var.project_id
  image_id    = "SUPPRIME"
}

variable "vm_name_pfx" {
  description = "VM Names"
  default     = "nextcloud-server-"
  type        = string
}

variable "new_vm_size" {
  description = "VM Size"
  default     = 20
  type        = number
}

resource "scaleway_instance_server" "nextcloud-server" {
  name        = "${var.vm_name_pfx}"
  type        = "DEV1-S"
  image       = data.scaleway_instance_image.nextcloud_s.id
  project_id  = var.project_id
  root_volume {
    volume_type = "b_ssd"
    size_in_gb = var.new_vm_size
  }
}

resource "scaleway_instance_volume_attach" "example" {
  server_id    = SUPPRIME # Utilisez l'ID de votre instance
  volume_id    = SUPPRIME  # Utilisez l'ID de votre volume
  device_name  = "nextcloud_s-snapshot"  # Nom du dispositif
}