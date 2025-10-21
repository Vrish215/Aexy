import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Rocket } from 'lucide-react';

interface UpgradeModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

export function UpgradeModal({ isOpen, onOpenChange }: UpgradeModalProps) {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mb-4">
              <Rocket className="h-6 w-6 text-primary" />
          </div>
          <AlertDialogTitle className="text-center font-headline text-2xl">Access Premium Scenarios</AlertDialogTitle>
          <AlertDialogDescription className="text-center">
            You've discovered a premium scenario! Upgrade your plan to unlock this and many other advanced conversation practices.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="sm:justify-center">
          <AlertDialogCancel>Maybe Later</AlertDialogCancel>
          <AlertDialogAction>
            Upgrade Now
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
