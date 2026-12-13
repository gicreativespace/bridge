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


const parentTeluguQuotes = {
  1: { heading: "నమ్మకంతో వారాన్ని ప్రారంభించండి", message: "మీ బిడ్డకు ప్రతి ప్రశ్నకు సమాధానం తెలిసి ఉండాల్సిన అవసరం లేదు. మీ నమ్మకం, శ్రద్ధ, ప్రోత్సాహం వారికి ప్రయత్నం కొనసాగించే ధైర్యాన్ని ఇస్తాయి.", quote: "తమ ప్రయత్నాన్ని ఎవరో నమ్మినప్పుడు పిల్లల్లో ఆత్మవిశ్వాసం పెరుగుతుంది." },
  2: { heading: "మార్గనిర్దేశం చేసే ముందు వినండి", message: "మీ బిడ్డ తన ఆలోచనలు, ఆందోళనలు, కొత్త విషయాలను పంచుకునేందుకు సమయం ఇవ్వండి. ఓపికగా వినడం వారికి అర్థం చేసుకున్నారనే భావన కలిగిస్తుంది.", quote: "కొన్నిసార్లు గొప్ప సహాయం శ్రద్ధగా వినడం నుంచే మొదలవుతుంది." },
  3: { heading: "కుటుంబంలో ఆసక్తిని పెంచండి", message: "మీ బిడ్డ ఏమి నేర్చుకున్నారో మాట్లాడండి, కలిసి చిన్న ప్రశ్నలను అన్వేషించండి, వారి ఆసక్తిని అభినందించండి. ఇంటి ప్రోత్సాహంతో అభ్యాసం మరింత బలపడుతుంది.", quote: "ప్రశ్నలను స్వాగతించే ప్రతి చోట ఆసక్తిగల మనసు వికసిస్తుంది." },
  4: { heading: "అభివృద్ధికి సమయం ఇవ్వండి", message: "ప్రతి బిడ్డ ఎదుగుదల వేగం వేర్వేరుగా ఉంటుంది. ఇతరులతో పోల్చకుండా, తన గత పురోగతితో పోల్చి ప్రతి చిన్న ముందడుగును అభినందించండి.", quote: "ఎదుగుదలకు ఓపిక, ప్రోత్సాహం, సమయం అవసరం." },
  5: { heading: "మీ ప్రవర్తనతో విలువలు నేర్పండి", message: "పిల్లలు ప్రతిరోజూ చూసే విషయాల నుంచే నేర్చుకుంటారు. దయ, నిజాయితీ, బాధ్యత, గౌరవం వంటి విలువలను ఇంట్లో ఆచరించి చూపండి.", quote: "పిల్లలు చూసి నేర్చుకున్న విలువలే జీవితాంతం వారితో ఉంటాయి." },
  6: { heading: "పాఠశాలతో అనుసంధానంగా ఉండండి", message: "కుటుంబం మరియు పాఠశాల మధ్య మంచి భాగస్వామ్యం పిల్లలకు బలమైన తోడ్పాటునిస్తుంది. సమాచారం తెలుసుకుంటూ, బహిరంగంగా మాట్లాడుకుంటూ కలిసి ముందుకు సాగండి.", quote: "ఇల్లు, పాఠశాల కలిసి పనిచేస్తే పిల్లలకు మరింత బలమైన అండ లభిస్తుంది." },
  7: { heading: "ఫలితాన్ని మాత్రమే కాదు, బిడ్డను అభినందించండి", message: "మార్కులు లేదా బహుమతులకే పరిమితం కాకుండా, కృషి, దయ, ధైర్యం, పురోగతిని కూడా అభినందించండి. ప్రతి దశలోనూ మీ ప్రేమ వారికి తెలియజేయండి.", quote: "ప్రతి ఫలితానికి అతీతంగా తాము ప్రేమించబడుతున్నామని పిల్లలు తెలుసుకోవాలి." }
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

function createCroppedPhoto(source, zoom, horizontal, vertical) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onerror = () => reject(new Error("Could not process this photo."));
    image.onload = () => {
      const side = Math.min(image.naturalWidth, image.naturalHeight) / zoom;
      const left = (image.naturalWidth - side) * horizontal / 100;
      const top = (image.naturalHeight - side) * vertical / 100;
      const canvas = document.createElement("canvas");
      canvas.width = 480;
      canvas.height = 480;
      const context = canvas.getContext("2d");
      context.drawImage(image, left, top, side, side, 0, 0, 480, 480);
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    };
    image.src = source;
  });
}

export default function Welcome({ roles, selectedRole, onChooseRole, onSwitchRole }) {
  const [stage, setStage] = useState("profile");
  const [profile, setProfile] = useState(null);
  const [fullName, setFullName] = useState("");
  const [photo, setPhoto] = useState("");
  const [photoSource, setPhotoSource] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [cropZoom, setCropZoom] = useState(1);
  const [cropX, setCropX] = useState(50);
  const [cropY, setCropY] = useState(50);
  const [gender, setGender] = useState("");
  const [prefix, setPrefix] = useState("");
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
    setPhotoSource("");
    setGender(saved?.gender || "");
    setPrefix(saved?.prefix || "");
    setStage(saved?.gender && Object.prototype.hasOwnProperty.call(saved, "prefix") ? "daily-welcome" : "profile");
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
      const reader = new FileReader();
      reader.onload = () => {
        setPhotoSource(String(reader.result || ""));
        setCropZoom(1);
        setCropX(50);
        setCropY(50);
      };
      reader.onerror = () => setPhotoError("Unable to read this photo.");
      reader.readAsDataURL(file);
    } catch (error) {
      setPhotoError(error.message || "Could not load the photo.");
    }
  }

  async function saveProfile(event) {
    event.preventDefault();
    const cleanName = fullName.trim();
    if (!cleanName || !gender || !prefix) return;
    const finalPhoto = photoSource ? await createCroppedPhoto(photoSource, cropZoom, cropX, cropY) : photo;
    const nextProfile = { name: cleanName, gender, prefix, photo: finalPhoto || "", updatedAt: new Date().toISOString() };
    try {
      localStorage.setItem(profileKey(selectedRole), JSON.stringify(nextProfile));
      setPhoto(finalPhoto || "");
      setPhotoSource("");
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
                {photoSource || photo ? <img src={photoSource || photo} alt="Your profile preview" style={photoSource ? { objectFit: "cover", objectPosition: `${cropX}% ${cropY}%`, transform: `scale(${cropZoom})` } : undefined} /> : <span className="photo-placeholder">＋</span>}
                <span>{photoSource || photo ? "Add / Change Photo" : "Add Photo (Optional)"}</span>
              </label>
              <input id="role-profile-photo" className="visually-hidden-input" type="file" accept="image/*" onChange={handlePhotoChange} />
              {photoSource && (
                <div className="photo-adjust-panel">
                  <strong>Adjust Your Photo Before Saving</strong>
                  <div className="crop-preview-frame"><img src={photoSource} alt="Crop preview" style={{ objectFit: "cover", objectPosition: `${cropX}% ${cropY}%`, transform: `scale(${cropZoom})` }} /></div>
                  <label className="field-label">Zoom In / Out</label>
                  <input type="range" min="1" max="3" step="0.05" value={cropZoom} onChange={(event) => setCropZoom(Number(event.target.value))} />
                  <label className="field-label">Move Photo Left / Right</label>
                  <input type="range" min="0" max="100" value={cropX} onChange={(event) => setCropX(Number(event.target.value))} />
                  <label className="field-label">Move Photo Up / Down</label>
                  <input type="range" min="0" max="100" value={cropY} onChange={(event) => setCropY(Number(event.target.value))} />
                  <button className="text-button" type="button" onClick={() => { setPhotoSource(""); setPhotoError(""); setCropZoom(1); setCropX(50); setCropY(50); }}>Use Previous Photo</button>
                </div>
              )}
              <label className="field-label" htmlFor="profile-gender">Gender</label>
              <select id="profile-gender" className="bridge-input" value={gender} onChange={(event) => { setGender(event.target.value); setPrefix(""); }} required>
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
              <label className="field-label" htmlFor="profile-prefix">Name Prefix / Respect Title</label>
              <select id="profile-prefix" className="bridge-input" value={prefix} onChange={(event) => setPrefix(event.target.value)} required disabled={!gender}>
                <option value="">Select Prefix</option>
                {gender === "Male" && <><option value="Mr.">Mr.</option><option value="Shri">Shri</option><option value="Dr.">Dr.</option><option value="Prof.">Prof.</option><option value="Rev.">Rev.</option></>}
                {gender === "Female" && <><option value="Mrs.">Mrs.</option><option value="Miss">Miss</option><option value="Ms.">Ms.</option><option value="Smt.">Smt.</option><option value="Dr.">Dr.</option><option value="Prof.">Prof.</option><option value="Rev.">Rev.</option></>}
                {gender === "Prefer not to say" && <><option value="Mx.">Mx.</option><option value="Dr.">Dr.</option><option value="Prof.">Prof.</option><option value="Rev.">Rev.</option></>}
                <option value="None">No Prefix</option>
              </select>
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
                <h2>{parentLanguage === "తెలుగు" && selectedRole === "Parents" ? `నమస్కారం, ${profile?.prefix && profile.prefix !== "None" ? profile.prefix + " " : ""}${profile?.name || ""} గారు!` : `Welcome, ${profile?.prefix && profile.prefix !== "None" ? profile.prefix + " " : ""}${profile?.name || ""}!`}</h2>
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
                <h3>{selectedRole === "Parents" && parentLanguage === "తెలుగు" ? parentTeluguQuotes[quote.day]?.heading : quote.heading}</h3>
                <p>{selectedRole === "Parents" && parentLanguage === "తెలుగు" ? parentTeluguQuotes[quote.day]?.message : quote.message}</p>
                <blockquote>“{selectedRole === "Parents" && parentLanguage === "తెలుగు" ? parentTeluguQuotes[quote.day]?.quote : quote.quote}”</blockquote>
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
            <p className="respectful-login">{parentLanguage === "తెలుగు" && selectedRole === "Parents" ? "గౌరవనీయులైన" : "Respected"} {profile?.prefix && profile.prefix !== "None" ? profile.prefix + " " : ""}{profile?.name || ""}</p>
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
                  <label className="field-label" htmlFor="parent-phone">{parentLanguage === "తెలుగు" ? "ఫోన్ నంబర్" : "Phone Number"}</label>
                  <input className="bridge-input" id="parent-phone" type="tel" inputMode="numeric" placeholder={parentLanguage === "తెలుగు" ? "నమోదు చేసిన ఫోన్ నంబర్" : "Enter registered phone number"} autoComplete="tel" required />
                  <label className="field-label" htmlFor="parent-class">{parentLanguage === "తెలుగు" ? "పిల్లల తరగతి" : "Child's Class"}</label>
                  <input className="bridge-input" id="parent-class" type="text" placeholder={parentLanguage === "తెలుగు" ? "తరగతి నమోదు చేయండి" : "Enter class"} required />
                  <label className="field-label" htmlFor="parent-type">{parentLanguage === "తెలుగు" ? "మీ సంబంధం" : "Parent Role"}</label>
                  <select className="bridge-input" id="parent-type" value={parentType} onChange={(event) => setParentType(event.target.value)} required>
                    <option value="">{parentLanguage === "తెలుగు" ? "తండ్రి / తల్లి / సంరక్షకులు ఎంచుకోండి" : "Select Father / Mother / Guardian"}</option>
                    <option value="Father">{parentLanguage === "తెలుగు" ? "తండ్రి" : "Father"}</option>
                    <option value="Mother">{parentLanguage === "తెలుగు" ? "తల్లి" : "Mother"}</option>
                    <option value="Guardian">{parentLanguage === "తెలుగు" ? "సంరక్షకులు" : "Guardian"}</option>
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
