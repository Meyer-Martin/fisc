terraform {
  required_version = ">= 1.3"

  required_providers {
    scaleway = {
      source  = "scaleway/scaleway"
      version = "~> 2.49"
    }
  }
}

# Les identifiants viennent de l'environnement : SCW_ACCESS_KEY,
# SCW_SECRET_KEY et SCW_DEFAULT_PROJECT_ID. Jamais d'un fichier du dépôt.
provider "scaleway" {
  region = var.region
  zone   = var.zone
}

resource "scaleway_instance_ip" "this" {}

resource "scaleway_instance_security_group" "web" {
  name                    = "${var.server_name}-web"
  description             = "HTTP et HTTPS seulement"
  inbound_default_policy  = "drop"
  outbound_default_policy = "accept"

  inbound_rule {
    action   = "accept"
    protocol = "TCP"
    port     = 80
  }

  inbound_rule {
    action   = "accept"
    protocol = "TCP"
    port     = 443
  }
}

resource "scaleway_instance_server" "nextcloud" {
  name              = var.server_name
  type              = var.instance_type
  image             = var.nextcloud_image_id
  ip_id             = scaleway_instance_ip.this.id
  security_group_id = scaleway_instance_security_group.web.id
  tags              = ["fisc"]

  root_volume {
    volume_type = "sbs_volume"
    size_in_gb  = var.disk_size
  }
}
