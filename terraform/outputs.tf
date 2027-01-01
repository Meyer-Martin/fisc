output "server_ip" {
  description = "Adresse IP publique du serveur"
  value       = scaleway_instance_ip.this.address
}
