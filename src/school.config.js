// School-specific details for this BRIDGE installation.
const schoolName = "SRI VISWA";

const schoolConfig = {
  schoolName,
  schoolLogo: "./sri-viswa-logo.webp",
  buildingImage: "./assets/sri-viswa-building.webp",
  bridgeLogo: "./bridge-logo.webp",
  appName: schoolName,
  tagline: "CONNECTING DIGITALLY",
  headerTagline: "BRIDGE · CONNECTING DIGITALLY",
  welcomeTagline: "Leading with vision, inspiring with values.",
  welcomeTaglineTelugu: "దూరదృష్టితో నడిపిస్తూ, విలువలతో స్ఫూర్తినిస్తూ.",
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
    { id: "whatsapp", label: "WhatsApp", url: "https://wa.me/918019033156" },
    { id: "youtube", label: "YouTube", url: "" },
    { id: "website", label: "Website", url: "https://surendra233.github.io/viswaschool/index.html" },
    { id: "instagram", label: "Instagram", url: "https://www.instagram.com/sri_viswa_co_school_palakol?knvt=MTJveDc2Y2hnb3JncQ==" },
    { id: "facebook", label: "Facebook", url: "" }
  ]
};
export default schoolConfig;
