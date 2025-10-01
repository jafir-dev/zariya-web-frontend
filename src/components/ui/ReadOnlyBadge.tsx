import { Badge } from '@/components/ui/badge';
import { Lock, Eye } from 'lucide-react';

interface ReadOnlyBadgeProps {
  className?: string;
}

export function ReadOnlyBadge({ className }: ReadOnlyBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={`bg-gray-50 text-gray-600 border-gray-200 ${className}`}
    >
      <Eye className="w-3 h-3 mr-1" />
      Read Only
    </Badge>
  );
}

interface DisabledFormFieldProps {
  children: React.ReactNode;
  reason?: string;
}

export function DisabledFormField({ children, reason }: DisabledFormFieldProps) {
  return (
    <div className="relative group">
      <div className="opacity-50 pointer-events-none">
        {children}
      </div>
      <div className="absolute inset-0 bg-gray-100 bg-opacity-50 rounded-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="text-center p-2">
          <Lock className="w-4 h-4 mx-auto mb-1 text-gray-500" />
          <p className="text-xs text-gray-600">
            {reason || 'This field is read-only for your role'}
          </p>
        </div>
      </div>
    </div>
  );
}