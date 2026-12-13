import schoolConfig from "../school.config";

const roleProfiles = {
  Principal: {
    name: "Dr. Sarvepalli Radhakrishnan",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Dr._Radhakrishnan.jpg",
    alt: "Dr. Sarvepalli Radhakrishnan"
  },
  Teachers: {
    name: "Savitribai Phule",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Savitri_bai.jpg",
    alt: "Savitribai Phule"
  },
  Incharges: {
    name: "Durgabai Deshmukh",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Durgabai_deshmukh.jpg",
    alt: "Durgabai Deshmukh"
  },
  "Office Staff": {
    name: "Dr. K. Kasturirangan",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Kasturirangan_at_IISc_%283x4_cropped%29.jpg",
    alt: "Dr. K. Kasturirangan"
  },
  Parents: {
    name: "Dr. A. P. J. Abdul Kalam",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/A._P._J._Abdul_Kalam.jpg",
    alt: "Dr. A. P. J. Abdul Kalam"
  }
};

export default function Welcome({ roles, selectedRole, onChooseRole, onSwitchRole }) {
  return (
    <main className="welcome-wrap">
      {!selectedRole && (
        <section className="school-hero" aria-label="Sri Viswa School">
          <div className="school-hero-copy">
            <div className="eyebrow">WELCOME TO</div>
            <h1>SRI VISWA</h1>
            <p className="welcome-message">Together We Learn, Grow and Achieve.</p>
            <p className="welcome-subtitle">A digitally connected school community.</p>
          </div>
          <div className="school-hero-art">
            <img src={schoolConfig.buildingImage} alt="Sri Viswa E.M. School, Palakol" />
          </div>
        </section>
      )}

      {selectedRole ? (
        <section className="login-placeholder">
          <h2>{selectedRole} Login</h2>
          <p>Secure sign-in is being prepared. Your school login will be enabled after the account and security setup.</p>
          <button className="back-button" onClick={onSwitchRole} type="button">← Switch Role</button>
        </section>
      ) : (
        <section className="role-section" aria-label="Choose your role">
          <div className="role-section-heading">
            <div className="eyebrow">WELCOME TO YOUR SCHOOL COMMUNITY</div>
            <h2>Select Your Role</h2>
          </div>
          <div className="role-grid">
            {roles.map((role) => {
              const profile = roleProfiles[role];
              return (
                <button className="role-card" key={role} onClick={() => onChooseRole(role)} type="button">
                  <span className="role-portrait">
                    <img src={profile.image} alt={profile.alt} loading="lazy" />
                  </span>
                  <strong>{role}</strong>
                  <span className="role-person-name">{profile.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}