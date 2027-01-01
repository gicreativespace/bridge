import { useEffect, useMemo, useState } from "react";
import schoolConfig from "../school.config";
import { getRoleQuote } from "../data/roleQuotes";
import SocialRibbon from "../components/SocialRibbon";
import { readDemoCollection } from "../shared/data/demoSchoolStore";

const roleProfiles = Object.fromEntries(schoolConfig.roles.map((role) => [role.id, { name: role.personName, image: role.image, alt: role.alt }]));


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

export default function Welcome({ roles, selectedRole, onChooseRole, onSwitchRole, onDemoLogin, parentLanguage, onParentLanguageChange }) {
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
  const [parentType, setParentType] = useState("");
  const [parentClass, setParentClass] = useState("");
  const [parentLookupStarted, setParentLookupStarted] = useState(false);
  const [parentLookupMessage, setParentLookupMessage] = useState("");
  const [parentRoll, setParentRoll] = useState("");
  const [studentName, setStudentName] = useState("");
  const [studentDob, setStudentDob] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [parentPin, setParentPin] = useState("");
  const [linkedChildren, setLinkedChildren] = useState(() => { try { return JSON.parse(localStorage.getItem("bridge-parent-children") || "[]"); } catch { return []; } });
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(5);
  const [hasAttemptedLogin, setHasAttemptedLogin] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const staffProfiles = ["Incharges", "Teachers"].includes(selectedRole)
    ? readDemoCollection("staff", []).filter((person) => person.role === (selectedRole === "Incharges" ? "Incharge" : "Teacher") && person.status === "Active")
    : [];
  const quote = useMemo(() => selectedRole ? getRoleQuote(roleKeys[selectedRole]) : null, [selectedRole]);
  const isTeluguParent = selectedRole === "Parents" && parentLanguage === "తెలుగు";
  const tr = (english, telugu) => isTeluguParent ? telugu : english;
  const parentTeluguThemes = { 1: "ప్రోత్సాహం", 2: "శ్రద్ధగా వినడం", 3: "నేర్చుకోవడం", 4: "ఓర్పు", 5: "మంచి విలువలు", 6: "భాగస్వామ్యం", 7: "ప్రేమ" };
  const parentLanguageToggle = (
    <div className="language-toggle" aria-label={tr("Parent language", "తల్లిదండ్రుల భాష")}>
      <button type="button" className={parentLanguage === "English" ? "active" : ""} onClick={() => updateParentLanguage("English")}>English</button>
      <button type="button" className={parentLanguage === "తెలుగు" ? "active" : ""} onClick={() => updateParentLanguage("తెలుగు")}>తెలుగు</button>
    </div>
  );

  useEffect(() => {
    if (!selectedRole) {
      setStage("profile");
      setProfile(null);
      return;
    }
    const saved = readProfile(selectedRole);
    setProfile(saved);
    setSelectedStaffId(saved?.staffId || "");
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
    onParentLanguageChange(language);
  }

  if (selectedRole && stage === "login") {
    return (
      <main lang={isTeluguParent ? "te" : "en"} className="welcome-wrap role-flow-wrap">
        <section className="login-form-card">
          <div className="login-school-name">{schoolConfig.schoolName}</div>
          {selectedRole === "Parents" && parentLanguageToggle}
          <span className="flow-step-label">DEMO ACCESS · UI PREVIEW</span>
          <p className="respectful-login">{tr("Welcome", "స్వాగతం")} {profile?.name || ""}</p>
          <h2>{selectedRole === "Parents" ? tr("Parents Login", "తల్లిదండ్రుల ప్రవేశం") : `${selectedRole} Login`}</h2>
          <p className="flow-intro">{tr("Login is temporarily bypassed so you can preview the dashboard. No account or database is used.", "డాష్‌బోర్డ్‌ను పరీక్షించడానికి తాత్కాలికంగా లాగిన్‌ను దాటవేస్తున్నాం. ఖాతా లేదా డేటాబేస్ ఉపయోగించబడదు.")}</p>
          {["Incharges", "Teachers"].includes(selectedRole) && <label className="field-label" htmlFor="staff-id-select">Select your Staff ID<select id="staff-id-select" className="bridge-input" value={selectedStaffId} onChange={(event) => setSelectedStaffId(event.target.value)} required><option value="">Choose Staff ID</option>{staffProfiles.map((person) => <option key={person.id} value={person.id}>{person.id} · {person.name}</option>)}</select>{staffProfiles.length === 0 && <small className="form-error">No active {selectedRole === "Teachers" ? "Teacher" : "Incharge"} profiles found. Ask the Principal to create a staff profile first.</small>}</label>}
          <button className="primary-button" type="button" disabled={["Incharges", "Teachers"].includes(selectedRole) && (!selectedStaffId || !staffProfiles.some((person) => person.id === selectedStaffId))} onClick={() => { if (["Incharges", "Teachers"].includes(selectedRole)) { const next = { ...(profile || {}), staffId: selectedStaffId }; localStorage.setItem(profileKey(selectedRole), JSON.stringify(next)); setProfile(next); } onDemoLogin(selectedRole); }}>{tr("Login", "ప్రవేశించండి")} <span aria-hidden="true">→</span></button>
          <p className="login-setup-note">Demo mode only · Authentication and Firestore are not connected.</p>
          <button className="text-button" type="button" onClick={() => setStage("daily-welcome")}>← {tr("Back to Welcome", "స్వాగత పేజీకి తిరిగి వెళ్లండి")}</button>
          <button className="text-button" type="button" onClick={onSwitchRole}>Switch Role</button>
        </section>
        <SocialRibbon isTeluguParent={isTeluguParent} />
      </main>
    );
  }

  if (selectedRole) {
    return (
      <main lang={isTeluguParent ? "te" : "en"} className={`welcome-wrap role-flow-wrap${stage === "daily-welcome" ? " daily-welcome-screen" : ""}`}>
        {stage === "profile" && (
          <section className="role-profile-card">
            <div className="login-school-name">{schoolConfig.schoolName}</div>
            {selectedRole === "Parents" && parentLanguageToggle}
            <span className="flow-step-label">{tr("FIRST-TIME PROFILE SETUP", "మొదటిసారి వివరాల నమోదు")}</span>
            <h2>{tr("Let’s Set Up Your Profile", "మీ వివరాలను నమోదు చేసుకోండి")}</h2>
            <p className="flow-intro">{tr("Let us know you. Add your name and a photo to personalise your school welcome screen.", "మీ పేరు, ఫోటోను జోడించి పాఠశాల స్వాగత పేజీని మీకు అనుగుణంగా మార్చుకోండి.")}</p>
            <form className="profile-form" onSubmit={saveProfile}>
              <label className="photo-picker" htmlFor="role-profile-photo">
                {photoSource || photo ? <img src={photoSource || photo} alt="Your profile preview" style={photoSource ? { objectFit: "cover", objectPosition: `${cropX}% ${cropY}%`, transform: `scale(${cropZoom})` } : undefined} /> : <span className="photo-placeholder">＋</span>}
                <span>{photoSource || photo ? tr("Add / Change Photo", "ఫోటోను జోడించండి / మార్చండి") : tr("Add Photo (Optional)", "ఫోటో జోడించండి (ఐచ్ఛికం)")}</span>
              </label>
              <input id="role-profile-photo" className="visually-hidden-input" type="file" accept="image/*" onChange={handlePhotoChange} />
              {photoSource && (
                <div className="photo-adjust-panel">
                  <strong>{tr("Adjust Your Photo Before Saving", "సేవ్ చేయడానికి ముందు ఫోటోను సర్దుబాటు చేయండి")}</strong>
                  <div className="crop-preview-frame"><img src={photoSource} alt="Crop preview" style={{ objectFit: "cover", objectPosition: `${cropX}% ${cropY}%`, transform: `scale(${cropZoom})` }} /></div>
                  <label className="field-label">{tr("Zoom In / Out", "ఫోటో పరిమాణం పెంచండి / తగ్గించండి")}</label>
                  <input type="range" min="1" max="3" step="0.05" value={cropZoom} onChange={(event) => setCropZoom(Number(event.target.value))} />
                  <label className="field-label">{tr("Move Photo Left / Right", "ఫోటోను ఎడమకు / కుడికి జరపండి")}</label>
                  <input type="range" min="0" max="100" value={cropX} onChange={(event) => setCropX(Number(event.target.value))} />
                  <label className="field-label">{tr("Move Photo Up / Down", "ఫోటోను పైకి / కిందికి జరపండి")}</label>
                  <input type="range" min="0" max="100" value={cropY} onChange={(event) => setCropY(Number(event.target.value))} />
                  <button className="text-button" type="button" onClick={() => { setPhotoSource(""); setPhotoError(""); setCropZoom(1); setCropX(50); setCropY(50); }}>{tr("Use Previous Photo", "మునుపటి ఫోటోను ఉపయోగించండి")}</button>
                </div>
              )}
              <label className="field-label" htmlFor="profile-gender">{tr("Gender", "లింగం")}</label>
              <select id="profile-gender" className="bridge-input" value={gender} onChange={(event) => { setGender(event.target.value); setPrefix(""); }} required>
                <option value="">{tr("Select Gender", "లింగాన్ని ఎంచుకోండి")}</option>
                <option value="Male">{tr("Male", "పురుషుడు")}</option>
                <option value="Female">{tr("Female", "స్త్రీ")}</option>
                <option value="Prefer not to say">{tr("Prefer not to say", "చెప్పదలచుకోలేదు")}</option>
              </select>
              <label className="field-label" htmlFor="profile-prefix">{tr("Name Prefix / Respect Title", "పేరు ముందు గౌరవ సూచక పదం")}</label>
              <select id="profile-prefix" className="bridge-input" value={prefix} onChange={(event) => setPrefix(event.target.value)} required disabled={!gender}>
                <option value="">{tr("Select Prefix", "గౌరవ సూచక పదాన్ని ఎంచుకోండి")}</option>
                {gender === "Male" && <><option value="Mr.">Mr.</option><option value="Shri">Shri</option><option value="Dr.">Dr.</option><option value="Prof.">Prof.</option><option value="Rev.">Rev.</option></>}
                {gender === "Female" && <><option value="Mrs.">Mrs.</option><option value="Miss">Miss</option><option value="Ms.">Ms.</option><option value="Smt.">Smt.</option><option value="Dr.">Dr.</option><option value="Prof.">Prof.</option><option value="Rev.">Rev.</option></>}
                {gender === "Prefer not to say" && <><option value="Mx.">Mx.</option><option value="Dr.">Dr.</option><option value="Prof.">Prof.</option><option value="Rev.">Rev.</option></>}
                <option value="None">{tr("No Prefix", "గౌరవ సూచకం వద్దు")}</option>
              </select>
              <label className="field-label" htmlFor="profile-full-name">{tr("Full Name", "పూర్తి పేరు")}</label>
              <input id="profile-full-name" className="bridge-input" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder={tr("Enter your full name", "మీ పూర్తి పేరు నమోదు చేయండి")} autoComplete="name" required />
              {photoError && <p className="form-error">{isTeluguParent ? "ఫోటోను జోడించడంలో సమస్య ఏర్పడింది. దయచేసి మరో ఫోటోను ఎంచుకోండి." : photoError}</p>}
              <button className="primary-button" type="submit">{tr("Save & Continue", "సేవ్ చేసి కొనసాగండి")}</button>
            </form>
            <button className="text-button" type="button" onClick={onSwitchRole}>← {tr("Switch Role", "పాత్రను మార్చండి")}</button>
          </section>
        )}

        {stage === "daily-welcome" && (
          <section className="daily-welcome-card">
            <div className="login-school-name">{schoolConfig.schoolName}</div>
            <div className="personal-welcome">
              {profile?.photo ? <img className="welcome-avatar" src={profile.photo} alt={profile.name} /> : <div className="welcome-avatar avatar-fallback">{profile?.name?.charAt(0)?.toUpperCase()}</div>}
              <div className="personal-welcome-copy">
                <span className="flow-step-label">{selectedRole === "Parents" ? tr("PARENTS", "తల్లిదండ్రులు") : selectedRole.toUpperCase()}</span>
                <h2>{tr("Namaste!", "నమస్కారం!")}</h2>
                <p className="welcome-respected-name">{tr("Respected", "గౌరవనీయులైన")} {profile?.prefix && profile.prefix !== "None" ? profile.prefix + " " : ""}{profile?.name || ""}</p>
                <p className="welcome-school-message">{tr("Welcome to", "స్వాగతం")} {schoolConfig.schoolName}</p>
                <p className="welcome-tagline">{tr(schoolConfig.welcomeTagline, schoolConfig.welcomeTaglineTelugu)}</p>
              </div>
            </div>
            {selectedRole === "Parents" && parentLanguageToggle}
            {quote && (
              <div className="daily-quote-panel">
                <span className="quote-thought-label">{tr("TODAY'S THOUGHT", "నేటి ఆలోచన")}</span>
                <h3 className="quote-weekday">{new Intl.DateTimeFormat(isTeluguParent ? "te-IN" : "en", { weekday: "long" }).format(new Date())}</h3>
                <p className="quote-date">{new Intl.DateTimeFormat(isTeluguParent ? "te-IN" : "en-GB", { day: "2-digit", month: "long", year: "numeric" }).format(new Date())}</p>
                <h3 className="quote-theme">{isTeluguParent ? parentTeluguThemes[quote.day] : quote.theme}</h3>
                <span className="quote-inspiration-label">{tr("INSPIRATIONAL QUOTE", "స్ఫూర్తిదాయక సూక్తి")}</span>
                <blockquote>“{selectedRole === "Parents" && parentLanguage === "తెలుగు" ? parentTeluguQuotes[quote.day]?.quote : quote.quote}”</blockquote>
              </div>
            )}
            <button className="primary-button" type="button" onClick={() => setStage("login")}>{tr("Continue to Login", "ప్రవేశానికి కొనసాగండి")} <span aria-hidden="true">→</span></button>
            <button className="text-button" type="button" onClick={() => setStage("profile")}>{tr("Edit My Details", "నా వివరాలను సవరించండి")}</button>
            <button className="text-button" type="button" onClick={onSwitchRole}>Switch Role</button>
          </section>
        )}

        {stage === "login" && (
          <section className="login-form-card">
            <div className="login-school-name">{schoolConfig.schoolName}</div>
            {selectedRole === "Parents" && parentLanguageToggle}
            <span className="flow-step-label">{tr("SECURE SCHOOL ACCESS", "సురక్షిత పాఠశాల ప్రవేశం")}</span>
            <p className="respectful-login">{parentLanguage === "తెలుగు" && selectedRole === "Parents" ? "గౌరవనీయులైన" : "Respected"} {profile?.prefix && profile.prefix !== "None" ? profile.prefix + " " : ""}{profile?.name || ""}</p>
            <h2>{selectedRole === "Parents" ? tr("Parents Login", "తల్లిదండ్రుల ప్రవేశం") : `${selectedRole} Login`}</h2>
            <p className="flow-intro">{selectedRole === "Parents" ? tr("Connect your child or children to access the school portal.", "పాఠశాల వివరాలను చూడటానికి మీ పిల్లలను మీ ఖాతాతో అనుసంధానించండి.") : "Sign in to continue to your school."}</p>
            <form className="credential-form" onSubmit={(event) => { event.preventDefault(); if (selectedRole !== "Parents") { setHasAttemptedLogin(true); const remaining = Math.max(0, attemptsLeft - 1); setAttemptsLeft(remaining); setLoginError(remaining > 0 ? `Incorrect password or PIN. ${remaining} attempts remaining.` : "All 5 attempts are used. Please contact your school administrator."); } }}>
              {selectedRole === "Principal" ? (
                <>
                  <label className="field-label" htmlFor="principal-email">Email Address</label>
                  <input className="bridge-input" id="principal-email" type="email" placeholder="Enter your registered email" autoComplete="username" required />
                  <label className="field-label" htmlFor="principal-password">Password</label>
                  <input className="bridge-input" id="principal-password" type="password" placeholder="Enter your password" autoComplete="current-password" required />
                </>
              ) : selectedRole === "Parents" ? (
                <div className="parent-link-flow">
                  <div className="parent-step-heading">{tr("Find & Link Your Child", "మీ బిడ్డ వివరాలను కనుగొని అనుసంధానించండి")}</div>
                  <p className="parent-flow-note">{tr("Welcome", "స్వాగతం")}, {profile?.name || tr("Parent", "తల్లిదండ్రి")}. {tr("Start with your child’s class and roll number. We’ll show the matching school record before asking you to verify your details.", "ముందుగా మీ బిడ్డ చదువుతున్న తరగతి, రోల్ నంబరు నమోదు చేయండి. మీ వివరాల నిర్ధారణకు ముందు సరిపోలిన విద్యార్థి రికార్డును చూపిస్తాము.")}</p>
                  {linkedChildren.length > 0 && (
                    <div className="linked-children-panel">
                      <div className="linked-children-heading">{tr("Children linked to your profile", "మీ ఖాతాకు అనుసంధానమైన పిల్లలు")} <span>{linkedChildren.length}</span></div>
                      {linkedChildren.map((child, index) => <div className="linked-child-row" key={child.id || index}><strong>{child.name}</strong><span>{tr("Class", "తరగతి")} {child.className} · {tr("Roll No.", "రోల్ నంబరు")} {child.roll}</span></div>)}
                    </div>
                  )}
                  <div className="parent-step-card">
                    <span className="parent-step-number">{tr("STEP 01", "దశ 01")}</span>
                    <h3>{tr("Find your child in school records", "పాఠశాల రికార్డుల్లో మీ బిడ్డ వివరాలను కనుగొనండి")}</h3>
                    <label className="field-label" htmlFor="parent-class">{tr("Child’s Class", "బిడ్డ చదువుతున్న తరగతి")}</label>
                    <select className="bridge-input" id="parent-class" value={parentClass} onChange={(event) => { setParentClass(event.target.value); setParentLookupStarted(false); setParentLookupMessage(""); }} required><option value="">{tr("Select Class", "తరగతిని ఎంచుకోండి")}</option>{Array.from({ length: 10 }, (_, index) => <option key={index + 1} value={String(index + 1)}>{tr("Class", "తరగతి")} {index + 1}</option>)}</select>
                    <label className="field-label" htmlFor="parent-roll">{tr("Student Roll Number", "విద్యార్థి రోల్ నంబరు")}</label>
                    <input className="bridge-input" id="parent-roll" value={parentRoll} onChange={(event) => { setParentRoll(event.target.value); setParentLookupStarted(false); setParentLookupMessage(""); }} placeholder={tr("Enter roll number", "రోల్ నంబరు నమోదు చేయండి")} inputMode="numeric" required />
                    <button className="primary-button" type="button" disabled={!parentClass || !parentRoll.trim()} onClick={() => { setParentLookupStarted(true); setParentLookupMessage("School student records are not connected yet. Once the school directory is connected, the matching student name and class details will appear here automatically."); }}>{tr("Find Student", "విద్యార్థిని కనుగొనండి")} <span aria-hidden="true">→</span></button>
                    {parentLookupStarted && <div className="student-lookup-pending"><span className="lookup-symbol">⌕</span><strong>{tr("Student record lookup is ready to connect", "విద్యార్థి వివరాల అన్వేషణ సేవ అనుసంధానానికి సిద్ధంగా ఉంది")}</strong><p>{isTeluguParent ? "పాఠశాల విద్యార్థుల రికార్డులు ఇంకా అనుసంధానించబడలేదు. పాఠశాల డైరెక్టరీ అనుసంధానమైన తర్వాత సరిపోలిన విద్యార్థి పేరు, తరగతి వివరాలు ఇక్కడ కనిపిస్తాయి." : parentLookupMessage}</p><small>{tr("Class", "తరగతి")} {parentClass} · {tr("Roll No.", "రోల్ నంబరు")} {parentRoll.trim()}</small></div>}
                  </div>
                  <div className={`parent-step-card parent-verify-card ${parentLookupStarted ? "is-pending" : "is-locked"}`}>
                    <span className="parent-step-number">{tr("STEP 02", "దశ 02")}</span>
                    <h3>{tr("Verify your parent details", "తల్లిదండ్రుల వివరాలను నిర్ధారించండి")}</h3>
                    <p className="parent-flow-note">{tr("After the student record is found, confirm the details registered with the school.", "విద్యార్థి వివరాలు గుర్తించిన తర్వాత పాఠశాలలో నమోదు చేసిన మీ వివరాలను నిర్ధారించండి.")}</p>
                    <label className="field-label" htmlFor="parent-type">{tr("Your Relationship", "మీ సంబంధం")}</label>
                    <select className="bridge-input" id="parent-type" value={parentType} onChange={(event) => setParentType(event.target.value)} disabled={!parentLookupStarted}><option value="">{tr("Select Father / Mother / Guardian", "తండ్రి / తల్లి / సంరక్షకులు ఎంచుకోండి")}</option><option value="Father">{tr("Father", "తండ్రి")}</option><option value="Mother">{tr("Mother", "తల్లి")}</option><option value="Guardian">{tr("Guardian", "సంరక్షకులు")}</option></select>
                    <label className="field-label" htmlFor="student-dob">{tr("Student Date of Birth", "విద్యార్థి పుట్టిన తేదీ")}</label>
                    <input className="bridge-input" id="student-dob" type="date" value={studentDob} onChange={(event) => setStudentDob(event.target.value)} disabled={!parentLookupStarted} />
                    <label className="field-label" htmlFor="parent-phone">{tr("Registered Parent Phone Number", "నమోదు చేసిన తల్లిదండ్రుల ఫోన్ నంబరు")}</label>
                    <input className="bridge-input" id="parent-phone" type="tel" inputMode="numeric" value={parentPhone} onChange={(event) => setParentPhone(event.target.value)} placeholder={tr("Enter registered phone number", "నమోదు చేసిన ఫోన్ నంబరు నమోదు చేయండి")} disabled={!parentLookupStarted} />
                    <label className="field-label" htmlFor="parent-pin">{tr("School-Issued Parent PIN", "పాఠశాల అందించిన తల్లిదండ్రుల PIN")}</label>
                    <input className="bridge-input" id="parent-pin" type="password" inputMode="numeric" value={parentPin} onChange={(event) => setParentPin(event.target.value)} placeholder={tr("Enter PIN given by school", "పాఠశాల ఇచ్చిన PIN నమోదు చేయండి")} disabled={!parentLookupStarted} />
                    <button className="primary-button" type="button" disabled>{tr("Verify & Link Child", "నిర్ధారించి బిడ్డను అనుసంధానించండి")}</button>
                    <p className="login-setup-note">{tr("Verification and linking will be enabled when the school record lookup and secure verification service are connected. No child is linked until those checks succeed.", "పాఠశాల రికార్డుల అన్వేషణ, సురక్షిత నిర్ధారణ సేవలు అనుసంధానమైన తర్వాత ఈ ప్రక్రియ అందుబాటులోకి వస్తుంది. నిర్ధారణ పూర్తయ్యే వరకు ఏ బిడ్డా అనుసంధానించబడరు.")}</p>
                  </div>
                  <button className="secondary-action-button" type="button" onClick={() => setStage("daily-welcome")}>{tr("Finish for Now", "ప్రస్తుతానికి ముగించండి")} ({linkedChildren.length} {tr("linked", "అనుసంధానమయ్యారు")})</button>
                </div>
              ) : (
                <>
                  <label className="field-label" htmlFor="staff-phone">Phone Number</label>
                  <input className="bridge-input" id="staff-phone" type="tel" inputMode="numeric" placeholder="Enter registered phone number" autoComplete="tel" required />
                  <label className="field-label" htmlFor="staff-pin">PIN</label>
                  <input className="bridge-input" id="staff-pin" type="password" inputMode="numeric" placeholder="Enter your PIN" autoComplete="current-password" required />
                </>
              )}
                            {selectedRole !== "Parents" && <>
                {hasAttemptedLogin && <div className="attempt-status"><div className="attempt-dots">{Array.from({ length: 5 }, (_, index) => <span key={index} className={index < attemptsLeft ? "attempt-dot" : "attempt-dot used"} />)}</div><span>{attemptsLeft} attempts remaining</span></div>}
                {loginError && <p className="form-error">{loginError}</p>}
                <button className="primary-button" type="submit">Login Securely</button>
                <button className="text-button forgot-password-button" type="button" onClick={() => setForgotPasswordOpen(!forgotPasswordOpen)}>Forgot Password / PIN?</button>
                {forgotPasswordOpen && <div className="forgot-password-panel">For account recovery, please contact your school administrator. Secure password reset will be enabled with authentication setup.</div>}
                <p className="login-setup-note">Login attempts and password verification become active after secure authentication is connected.</p>
              </>}
            </form>
            <button className="text-button" type="button" onClick={() => setStage("daily-welcome")}>← {tr("Back to Welcome", "స్వాగత పేజీకి తిరిగి వెళ్లండి")}</button>
            <button className="text-button" type="button" onClick={onSwitchRole}>Switch Role</button>
          </section>
        )}
      </main>
    );
  }

  return (
    <main className="welcome-wrap role-selection-wrap">
      <section className="role-section" aria-label="Choose your role">
        <div className="role-section-heading">
          <div className="eyebrow">WELCOME TO OUR SCHOOL COMMUNITY</div>
          <h2>Select Your Role</h2>
        </div>
        <div className="role-grid">
          {roles.map((role) => {
            const roleConfig = schoolConfig.roles.find((item) => item.id === role);
            const profile = roleProfiles[role];
            if (!profile) return null;
            return (
              <button className={`role-card${role === "Parents" ? " role-card-parent" : ""}`} key={role} onClick={() => onChooseRole(role)} type="button">
                <span className="role-portrait">
                  <img src={profile.image} alt={profile.alt} loading="lazy" />
                </span>
                <span className="role-card-copy">
                  <strong>{roleConfig?.label || role}</strong>
                  <span className="role-person-name">{profile.name}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>
      <SocialRibbon isTeluguParent={false} />
    </main>
  );
}
