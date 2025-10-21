import { Flame, LogOut, Trophy } from 'lucide-react';
import { User } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ThemeToggle } from '../theme-toggle';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { Button } from '../ui/button';
import { useAuth } from '@/firebase';

interface DashboardHeaderProps {
  user: User;
  limit: number;
  conversationsToday: number;
}

export function DashboardHeader({ user, limit, conversationsToday }: DashboardHeaderProps) {
  const progress = (conversationsToday / limit) * 100;
  const auth = useAuth();

  return (
    <div className="ml-auto flex items-center gap-4">
      <div className="hidden sm:flex items-center gap-4">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-orange-500" />
                <span className="font-medium">{user.streak} day streak</span>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>Keep practicing every day to build your streak!</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-2 w-32">
                <div className="w-full">
                  <Progress value={progress} className="h-2" />
                  <p className="text-xs text-muted-foreground text-center mt-1">
                    {conversationsToday}/{limit} conversations
                  </p>
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>Your daily conversation limit. Resets at midnight UTC.</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <Badge variant="secondary" className="flex items-center gap-1">
          <Trophy className="h-4 w-4 text-yellow-500" />
          {user.level}
        </Badge>
      </div>

      <ThemeToggle />
      <Button variant="ghost" size="icon" onClick={() => auth.signOut()}>
        <LogOut className="h-5 w-5" />
        <span className="sr-only">Sign out</span>
      </Button>
    </div>
  );
}
