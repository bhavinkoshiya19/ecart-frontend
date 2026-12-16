import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return <section className="section centered-state not-found"><span className="eyebrow">A LITTLE OFF THE PATH</span><h1>There’s nothing<br /><em>here just yet.</em></h1><p>This page might have moved on to a slower pace.</p><Link to="/" className="button button-dark"><ArrowLeft size={15} /> Back to the beginning</Link></section>;
}
