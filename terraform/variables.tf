variable "server_name" {
  description = "Nom du serveur, choisi par l'utilisateur"
  type        = string

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{1,38}[a-z0-9]$", var.server_name))
    error_message = "3 à 40 caractères : minuscules, chiffres et tirets."
  }
}

variable "disk_size" {
  description = "Taille du disque, en Go"
  type        = number

  validation {
    condition     = var.disk_size >= 20 && var.disk_size <= 500
    error_message = "Entre 20 et 500 Go."
  }
}

variable "nextcloud_image_id" {
  description = "Identifiant de votre image Scaleway avec Nextcloud préinstallé"
  type        = string
}

variable "instance_type" {
  description = "Gamme de l'instance Scaleway"
  type        = string
  default     = "DEV1-S"
}

variable "region" {
  type    = string
  default = "fr-par"
}

variable "zone" {
  type    = string
  default = "fr-par-2"
}
