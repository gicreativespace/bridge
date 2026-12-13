const roleIcons = {
  Principal: "P",
  Teachers: "T",
  Incharges: "I",
  "Office Staff": "O",
  Parents: "Pa"
};

export default function Welcome({ roles, selectedRole, onChooseRole, onSwitchRole }) {
  return (
    <main className="welcome-wrap">
      <section className="welcome-heading">
        <div className="eyebrow">A SMARTER WAY TO RUN YOUR SCHOOL</div>
        <h1>Welcome to BRIDGE</h1>
        <p>One simple place to connect your school, staff, students and parents.</p>
      </section>

      {selectedRole ? (
        <section className="login-placeholder">
          <div className="role-icon">{roleIcons[selectedRole]}</div>
          <h2>{selectedRole} Login</h2>
          <p>Secure sign-in is being prepared. Your school login will be enabled after the account and security setup.</p>
          <button className="back-button" onClick={onSwitchRole} type="button">← Switch Role</button>
        </section>
      ) : (
        <>
          <div className="welcome-heading">
            <div className="eyebrow">SELECT YOUR ROLE</div>
          </div>
          <section className="role-grid" aria-label="Choose your role">
            {roles.map((role) => (
              <button className="role-card" key={role} onClick={() => onChooseRole(role)} type="button">
                <span className="role-icon">{roleIcons[role]}</span>
                <strong>{role}</strong>
              </button>
            ))}
          </section>
        </>
      )}
    </main>
  );
}