import { useEffect, useMemo, useState } from "react";
import schoolConfig from "../school.config";
import { getRoleQuote } from "../data/roleQuotes";

const roleProfiles = {
  Principal: { name: "Dr. Sarvepalli Radhakrishnan", image: "./assets/roles/principal.webp", alt: "Dr. Sarvepalli Radhakrishnan" },
  Teachers: { name: "Savitribai Phule", image: "./assets/roles/teacher.webp", alt: "Savitribai Phule" },
  Incharges: { name: "Durgabai Deshmukh", image: "./assets/roles/incharge.webp", alt: "Durgabai Deshmukh" },
  "Office Staff": { name: "Dr. K. Kasturirangan", image: "./assets/roles/office.webp", alt: "Dr. K. Kasturirangan" },
  Parents: { name: "Dr. A. P. J. Abdul Kalam", image: "./assets/roles/parents-apj-kalam-family.webp", alt: "Dr. A. P. J. Abdul Kalam family" }
};

const roleKeys = {
  Principal: "principal",
  Teachers: "teachers",
  Incharges: "incharges",
  "Office Staff": "officeStaff",
  Parents: "parents"
};

const profileKey = (role) => `bridge-profile-${role.toLowerCase().replace(/[^a-z]+/g, "-")}`;

function readProfile(role) {
  try {
    const saved = localStorage.getItem(profileKey(role));
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function compressPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Unable to read this photo."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("Please choose a valid image."));
      image.onload = () => {
        const max = 480;
        const scale = Math.min(1, max / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function Welcome({ roles, selectedRole, onChooseRole, onSwitchRole }) {
  const [stage, setStage] = useState("profile");
  const [profile, setProfile] = useState(null);
  const [fullName, setFullName] = useState("");
  const [photo, setPhoto] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [parentLanguage, setParentLanguage] = useState(() => localStorage.getItem("bridge-parent-language") || "English");
  const [parentType, setParentType] = useState("");
  const quote = useMemo(() => selectedRole ? getRoleQuote(roleKeys[selectedRole]) : null, [selectedRole]);

  useEffect(() => {
    if (!selectedRole) {
      setStage("profile");
      setProfile(null);
      return;
    }
    const saved = readProfile(selectedRole);
    setProfile(saved);
    setFullName(saved?.name || "");
    setPhoto(saved?.photo || "");
    setStage(saved ? "daily-welcome" : "profile");
  }, [selectedRole]);

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please select an image file.");
      return;
    }
    try {
      setPhotoError("");
      setPhoto(await compressPhoto(file));
    } catch (error) {
      setPhotoError(error.message || "Could not load the photo.");
    }
  }

  function saveProfile(event) {
    event.preventDefault();
    const cleanName = fullName.trim();
    if (!cleanName) return;
    const nextProfile = { name: cleanName, photo, updatedAt: new Date().toISOString() };
    try {
      localStorage.setItem(profileKey(selectedRole), JSON.stringify(nextProfile));
      setProfile(nextProfile);
      setStage("daily-welcome");
    } catch {
      setPhotoError("This photo is too large to save. Please choose a smaller photo.");
    }
  }

  function updateParentLanguage(language) {
    setParentLanguage(language);
    localStorage.setItem("bridge-parent-language", language);
  }

  if (selectedRole) {
    const greeting = selectedRole === "Parents"
      ? (parentLanguage === "తెలుగు" ? "స్వాగతం! మీ బడి కుటుంబానికి ఆనందంగా స్వాగతం." : "Welcome! We are happy to have you in our school community.")
      : "Welcome to your school community. Let us make today meaningful.";
    return (
      <main className="welcome-wrap role-flow-wrap">
        {stage === "profile" && (
          <section className="role-profile-card">
            <div className="login-school-name">{schoolConfig.schoolName}</div>
            <span className="flow-step-label">FIRST-TIME PROFILE SETUP</span>
            <h2>Welcome, {selectedRole}</h2>
            <p className="flow-intro">Let us know you. Add your name and a photo to personalise your school welcome screen.</p>
            <form className="profile-form" onSubmit={saveProfile}>
              <label className="photo-picker" htmlFor="role-profile-photo">
                {photo ? <img src={photo} alt="Your profile preview" /> : <span className="photo-placeholder">＋</span>}
                <span>{photo ? "Change Photo" : "Add Your Photo"}</span>
              </label>
              <input id="role-profile-photo" className="visually-hidden-input" type="file" accept="image/*" onChange={handlePhotoChange} />
              <label className="field-label" htmlFor="profile-full-name">Full Name</label>
              <input id="profile-full-name" className="bridge-input" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Enter your full name" autoComplete="name" required />
              {photoError && <p className="form-error">{photoError}</p>}
              <button className="primary-button" type="submit">Save & Continue</button>
            </form>
            <button className="text-button" type="button" onClick={onSwitchRole}>← Switch Role</button>
          </section>
        )}

        {stage === "daily-welcome" && (
          <section className="daily-welcome-card">
            <div className="login-school-name">{schoolConfig.schoolName}</div>
            <div className="personal-welcome">
              {profile?.photo ? <img className="welcome-avatar" src={profile.photo} alt={profile.name} /> : <div className="welcome-avatar avatar-fallback">{profile?.name?.charAt(0)?.toUpperCase()}</div>}
              <div className="personal-welcome-copy">
                <span className="flow-step-label">{selectedRole.toUpperCase()}</span>
                <h2>{parentLanguage === "తెలుగు" && selectedRole === "Parents" ? `నమస్కారం, ${profile?.name || ""} గారు!` : `Welcome, ${profile?.name || ""}!`}</h2>
                <p>{greeting}</p>
              </div>
            </div>
            {selectedRole === "Parents" && (
              <div className="language-toggle" aria-label="Parent language">
                <button type="button" className={parentLanguage === "English" ? "active" : ""} onClick={() => updateParentLanguage("English")}>English</button>
                <button type="button" className={parentLanguage === "తెలుగు" ? "active" : ""} onClick={() => updateParentLanguage("తెలుగు")}>తెలుగు</button>
              </div>
            )}
            {quote && (
              <div className="daily-quote-panel">
                <span className="quote-day">{new Intl.DateTimeFormat("en", { weekday: "long" }).format(new Date())} · {quote.theme}</span>
                <h3>{quote.heading}</h3>
                <p>{quote.message}</p>
                <blockquote>“{quote.quote}”</blockquote>
              </div>
            )}
            <button className="primary-button" type="button" onClick={() => setStage("login")}>Continue to Login <span aria-hidden="true">→</span></button>
            <button className="text-button" type="button" onClick={() => setStage("profile")}>Edit My Details</button>
            <button className="text-button" type="button" onClick={onSwitchRole}>Switch Role</button>
          </section>
        )}

        {stage === "login" && (
          <section className="login-form-card">
            <div className="login-school-name">{schoolConfig.schoolName}</div>
            <span className="flow-step-label">SECURE SCHOOL ACCESS</span>
            <h2>{selectedRole} Login</h2>
            <p className="flow-intro">Sign in to continue to your school.</p>
            <form className="credential-form" onSubmit={(event) => event.preventDefault()}>
              {selectedRole === "Principal" ? (
                <>
                  <label className="field-label" htmlFor="principal-email">Email Address</label>
                  <input className="bridge-input" id="principal-email" type="email" placeholder="Enter your registered email" autoComplete="username" required />
                  <label className="field-label" htmlFor="principal-password">Password</label>
                  <input className="bridge-input" id="principal-password" type="password" placeholder="Enter your password" autoComplete="current-password" required />
                </>
              ) : selectedRole === "Parents" ? (
                <>
                  <label className="field-label" htmlFor="parent-phone">Phone Number</label>
                  <input className="bridge-input" id="parent-phone" type="tel" inputMode="numeric" placeholder="Enter registered phone number" autoComplete="tel" required />
                  <label className="field-label" htmlFor="parent-class">Child's Class</label>
                  <input className="bridge-input" id="parent-class" type="text" placeholder="Enter class" required />
                  <label className="field-label" htmlFor="parent-type">Parent Role</label>
                  <select className="bridge-input" id="parent-type" value={parentType} onChange={(event) => setParentType(event.target.value)} required>
                    <option value="">Select Father / Mother / Guardian</option>
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                    <option value="Guardian">Guardian</option>
                  </select>
                </>
              ) : (
                <>
                  <label className="field-label" htmlFor="staff-phone">Phone Number</label>
                  <input className="bridge-input" id="staff-phone" type="tel" inputMode="numeric" placeholder="Enter registered phone number" autoComplete="tel" required />
                  <label className="field-label" htmlFor="staff-pin">PIN</label>
                  <input className="bridge-input" id="staff-pin" type="password" inputMode="numeric" placeholder="Enter your PIN" autoComplete="current-password" required />
                </>
              )}
              <button className="primary-button" type="submit">Login</button>
              <p className="login-setup-note">Secure account verification will be connected in the authentication setup.</p>
            </form>
            <button className="text-button" type="button" onClick={() => setStage("daily-welcome")}>← Back to Welcome</button>
            <button className="text-button" type="button" onClick={onSwitchRole}>Switch Role</button>
          </section>
        )}
      </main>
    );
  }

  return (
    <main className="welcome-wrap">
      <section className="role-section" aria-label="Choose your role">
        <div className="role-section-heading">
          <div className="eyebrow">WELCOME TO OUR SCHOOL COMMUNITY</div>
          <h2>Select Your Role</h2>
        </div>
        <div className="role-grid">
          {roles.map((role) => {
            const profile = roleProfiles[role];
            if (!profile) return null;
            return (
              <button className={`role-card${role === "Parents" ? " role-card-parent" : ""}`} key={role} onClick={() => onChooseRole(role)} type="button">
                <span className="role-portrait">
                  <img src={profile.image} alt={profile.alt} loading="lazy" />
                </span>
                <span className="role-card-copy">
                  <strong>{role}</strong>
                  <span className="role-person-name">{profile.name}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
