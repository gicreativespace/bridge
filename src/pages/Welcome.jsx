import schoolConfig from "../school.config";

const roleProfiles = {
  Principal: { name: "Dr. Sarvepalli Radhakrishnan", image: "./assets/roles/principal.webp", alt: "Dr. Sarvepalli Radhakrishnan" },
  Teachers: { name: "Savitribai Phule", image: "./assets/roles/teacher.webp", alt: "Savitribai Phule" },
  Incharges: { name: "Durgabai Deshmukh", image: "./assets/roles/incharge.webp", alt: "Durgabai Deshmukh" },
  "Office Staff": { name: "Dr. K. Kasturirangan", image: "./assets/roles/office.webp", alt: "Dr. K. Kasturirangan" },
  Parents: { name: "Dr. A. P. J. Abdul Kalam", image: "./assets/roles/parents-apj-kalam-family.webp", alt: "Dr. A. P. J. Abdul Kalam family" }
};

export default function Welcome({ roles, selectedRole, onChooseRole, onSwitchRole }) {
  return (
    <main className="welcome-wrap">
      {selectedRole ? (
        <section className="login-placeholder">
          <div className="login-school-name">{schoolConfig.schoolName}</div>
          <h2>{selectedRole} Login</h2>
          <p>Sign in to continue to your school.</p>
          <button className="back-button" onClick={onSwitchRole} type="button">← Switch Role</button>
        </section>
      ) : (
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
      )}
    </main>
  );
}
