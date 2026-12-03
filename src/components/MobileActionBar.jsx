import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, FileText } from 'lucide-react';
import { InstagramIcon } from './Icons';
import { companyData } from '../data/companyData';

export default function MobileActionBar() {
  return (
    <aside className="mobile-action-bar" aria-label="Quick contact mobile bar">
      <a
        href={`mailto:${companyData.email}`}
        className="mobile-action-btn mobile-action-call"
        aria-label="Email Poorna Associates directly"
      >
        <Mail size={16} />
        <span>Email</span>
      </a>

      <a
        href={companyData.social.instagram.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mobile-action-btn mobile-action-call"
        aria-label="Visit Poorna Associates on Instagram"
      >
        <InstagramIcon size={16} />
        <span>Instagram</span>
      </a>

      <Link
        to="/contact#quote"
        className="mobile-action-btn mobile-action-quote"
        aria-label="Request a quotation"
      >
        <FileText size={16} />
        <span>Get Quote</span>
      </Link>
    </aside>
  );
}
