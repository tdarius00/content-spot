import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const NotFound = () => (
  <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
    <h1 className="font-display text-3xl font-bold">This page is off the map</h1>
    <p className="text-sm text-muted-foreground">The link may be old or mistyped.</p>
    <Button asChild className="rounded-full font-semibold">
      <Link to="/">Back to the map</Link>
    </Button>
  </div>
);

export default NotFound;
