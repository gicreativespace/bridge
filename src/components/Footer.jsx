import { useState } from "react";

export default function Footer() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <footer className="site-footer">
        <div>
          A work by{" "}
          <button className="footer-button" onClick={() => setIsOpen(true)} type="button">
            Godavari Creative Space
          </button>
        </div>
        <div className="footer-note">Your Digital Needs, Our Creativity.</div>
      </footer>

      {isOpen && (
        <div className="modal-backdrop" role="presentation" onClick={() => setIsOpen(false)}>
          <section className="brand-modal" role="dialog" aria-modal="true" aria-label="About Godavari Creative Space" onClick={(event) => event.stopPropagation()}>
            <img className="footer-bridge-logo" src="./bridge-logo.webp" alt="BRIDGE Connecting Digitally by Godavari Creative Space" />
            <h3>Godavari Creative Space</h3>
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