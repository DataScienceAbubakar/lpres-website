import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SubscribeForm from '../ui/SubscribeForm';
import { NEWSLETTERS } from '../../data/newsletters';
import './NewsletterSubscribe.css';

export default function NewsletterSubscribe({ showCover = true }) {
  const latest = NEWSLETTERS[0];

  return (
    <section className="nl-subscribe" id="subscribe">
      <div className={`container nl-subscribe__inner ${showCover ? '' : 'nl-subscribe__inner--solo'}`}>
        {showCover && (
          <Link to="/newsletter" className="nl-subscribe__cover">
            <img src={`/newsletter/${latest.slug}/cover.jpg`} loading="lazy"
              alt={`Cover of the Kwara L-PRES Newsletter, ${latest.label}, ${latest.date}`} />
          </Link>
        )}
        <div>
          <span className="section-label">Newsletter</span>
          <h2 className="nl-subscribe__title">Stay close to the transformation</h2>
          <p className="nl-subscribe__text">
            Subscribe for project updates, farmer stories and new editions of the Kwara L-PRES Newsletter.
          </p>
          <SubscribeForm />
          {showCover && (
            <Link to="/newsletter" className="nl-subscribe__read">
              Read the {latest.label}, {latest.date} <ArrowRight size={15} />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
