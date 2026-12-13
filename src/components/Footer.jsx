import { useState } from "react";
import schoolConfig from "../school.config";

export default function Footer() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <footer className="site-footer">
        <button className="footer-button" onClick={() => setIsOpen(true)} type="button" aria-label="About BRIDGE by GI">
          BRIDGE by GI
        </button>
      </footer>

      {isOpen && (
        <div className="modal-backdrop" role="presentation" onClick={() => setIsOpen(false)}>
          <section className="brand-modal" role="dialog" aria-modal="true" aria-label={`About ${schoolConfig.developer}`} onClick={event => event.stopPropagation()}>
            <img className="footer-bridge-logo" src={schoolConfig.bridgeLogo} alt={schoolConfig.appName} />
            <h3>{schoolConfig.developer}</h3>
            <p className="brand-tagline">Your Digital Needs, Our Creativity.</p>
            <p className="brand-contact-note">For your digital needs, contact us.</p>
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