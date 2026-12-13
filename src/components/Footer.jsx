import { useState } from "react";
import schoolConfig from "../school.config";

export default function Footer() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <footer className="site-footer">
        <div>
          A work by{" "}
          <button className="footer-button" onClick={() => setIsOpen(true)} type="button">
            {schoolConfig.developer}
          </button>
        </div>
        <div className="footer-note">Your Digital Needs, Our Creativity.</div>
      </footer>

      {isOpen && (
        <div className="modal-backdrop" role="presentation" onClick={() => setIsOpen(false)}>
          <section className="brand-modal" role="dialog" aria-modal="true" aria-label={`About ${schoolConfig.developer}`} onClick={event => event.stopPropagation()}>
            <img className="footer-bridge-logo" src={schoolConfig.bridgeLogo} alt={`${schoolConfig.appName} — ${schoolConfig.tagline}`} />
            <h3>{schoolConfig.developer}</h3>
            <p>Your Digital Needs, Our Creativity.</p>
            <div className="modal-actions">
              <a className="primary-link" href="https://wa.me/918985361991" target="_blank" rel="noreferrer">WhatsApp</a>
              <button className="back-button" onClick={() => setIsOpen(false)} type="button">Close</button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}