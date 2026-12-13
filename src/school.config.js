// School-specific details for this BRIDGE installation.
const schoolConfig = {
  schoolName: "SRI VISWA",
  schoolLogo: "./sri-viswa-logo.webp",
  buildingImage: "./assets/sri-viswa-building.webp",
  bridgeLogo: "./bridge-logo.webp",
  appName: "BRIDGE by GI",
  tagline: "CONNECTING DIGITALLY",
  developer: "Godavari Creative Space",
  // Edit role labels, inspirational names and image paths here for each school.
  roles: [
    { id: "Principal", label: "Principal", personName: "Dr. Sarvepalli Radhakrishnan", image: "./assets/roles/principal.webp", alt: "Dr. Sarvepalli Radhakrishnan" },
    { id: "Teachers", label: "Teachers", personName: "Savitribai Phule", image: "./assets/roles/teacher.webp", alt: "Savitribai Phule" },
    { id: "Incharges", label: "Incharges", personName: "Durgabai Deshmukh", image: "./assets/roles/incharge.webp", alt: "Durgabai Deshmukh" },
    { id: "Office Staff", label: "Office Staff", personName: "Swami Vivekananda", image: "./assets/roles/swami-vivekananda.webp", alt: "Swami Vivekananda" },
    { id: "Parents", label: "Parents", personName: "Dr. A. P. J. Abdul Kalam", image: "./assets/roles/parents-apj-kalam-family.webp", alt: "Dr. A. P. J. Abdul Kalam family" }
  ],
  // Update these URLs for each school installation. Leave empty to show an icon only.
  socialLinks: [
    { id: "whatsapp", label: "WhatsApp", url: "" },
    { id: "youtube", label: "YouTube", url: "" },
    { id: "website", label: "Website", url: "" },
    { id: "instagram", label: "Instagram", url: "" },
    { id: "facebook", label: "Facebook", url: "" }
  ]
};
export default schoolConfig;
