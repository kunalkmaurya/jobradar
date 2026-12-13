import { Eye, EyeOff, Lock } from 'lucide-react';

interface RegistrationPasswordFieldsProps {
  password: string;
  confirmPassword: string;
  showPassword: boolean;
  setPassword: (value: string) => void;
  setConfirmPassword: (value: string) => void;
  setShowPassword: (value: boolean) => void;
}

export function RegistrationPasswordFields({
  password,
  confirmPassword,
  showPassword,
  setPassword,
  setConfirmPassword,
  setShowPassword,
}: RegistrationPasswordFieldsProps) {
  return (
    <>
      <div className="space-y-1">
        <label className="text-[10px] text-(--text-muted) uppercase font-semibold block">
          Password
        </label>
        <div className="relative flex items-center">
          <Lock className="w-4 h-4 absolute left-3 text-(--text-muted) pointer-events-none" />
          <input
            type={showPassword ? 'text' : 'password'}
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            className="w-full h-10 pl-9 pr-9 border border-(--border-subtle) bg-(--bg-app) text-(--text-primary) text-xs rounded-sm placeholder:text-(--text-muted) focus:border-(--border-focus) focus:ring-2 focus:ring-(--accent-primary)/20 focus:outline-none transition-all"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2.5 p-1 text-(--text-muted) hover:text-(--text-primary) transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>
      <div className="space-y-1">
        <label className="text-[10px] text-(--text-muted) uppercase font-semibold block">
          Confirm Password
        </label>
        <div className="relative flex items-center">
          <Lock className="w-4 h-4 absolute left-3 text-(--text-muted) pointer-events-none" />
          <input
            type={showPassword ? 'text' : 'password'}
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat password"
            className="w-full h-10 pl-9 pr-3 border border-(--border-subtle) bg-(--bg-app) text-(--text-primary) text-xs rounded-sm placeholder:text-(--text-muted) focus:border-(--border-focus) focus:ring-2 focus:ring-(--accent-primary)/20 focus:outline-none transition-all"
          />
        </div>
      </div>
    </>
  );
}
