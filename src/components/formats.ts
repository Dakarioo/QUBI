import { Link2, AlignLeft, Mail, Phone, MessageSquare, Wifi, ContactRound } from 'lucide-react'
export const formats = {
  url: [Link2, 'URL', 'Ouvrir un site'],
  text: [AlignLeft, 'Texte', 'Afficher un message'],
  email: [Mail, 'E-mail', 'Préparer un e-mail'],
  phone: [Phone, 'Téléphone', 'Lancer un appel'],
  sms: [MessageSquare, 'SMS', 'Préparer un SMS'],
  wifi: [Wifi, 'Wi-Fi', 'Partager un réseau'],
  contact: [ContactRound, 'Contact', 'Ajouter une vCard'],
} as const
