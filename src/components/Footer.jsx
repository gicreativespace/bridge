import { useState } from "react";
import schoolConfig from "../school.config";

export default function Footer({ isTeluguParent }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <footer className="site-footer">
        <button className="footer-button" onClick={() => setIsOpen(true)} type="button" aria-label={isTeluguParent ? "BRIDGE by GI గురించి" : "About BRIDGE by GI"}>
          BRIDGE by GI
        </button>
      </footer>

      {isOpen && (
        <div className="modal-backdrop" role="presentation" onClick={() => setIsOpen(false)}>
          <section className="brand-modal" role="dialog" aria-modal="true" aria-label={isTeluguParent ? "గోదావరి క్రియేటివ్ స్పేస్ గురించి" : `About ${schoolConfig.developer}`} onClick={event => event.stopPropagation()}>
            <img className="footer-bridge-logo" src={schoolConfig.bridgeLogo} alt={schoolConfig.appName} />
            <h3>{schoolConfig.developer}</h3>
            <p className="brand-tagline">{isTeluguParent ? "మీ డిజిటల్ అవసరాలకు మా సృజనాత్మకత." : "Your Digital Needs, Our Creativity."}</p>
            <p className="brand-contact-note">{isTeluguParent ? "మీ డిజిటల్ అవసరాల కోసం మమ్మల్ని సంప్రదించండి." : "For your digital needs, contact us."}</p>
            <div className="modal-actions">
              <a className="primary-link" href="https://wa.me/918985361991" target="_blank" rel="noreferrer">WhatsApp</a>
              <button className="back-button" onClick={() => setIsOpen(false)} type="button">{isTeluguParent ? "మూసివేయండి" : "Close"}</button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}