import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import { GraduationCap, Zap, Cloud } from 'lucide-react';

export function LoginPage() {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex w-[420px] shrink-0 flex-col bg-sidebar p-10 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-sidebar-primary/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3 mb-auto">
          <div className="w-10 h-10 bg-sidebar-primary rounded-xl flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-base font-bold text-sidebar-foreground">AWS Learn</p>
            <p className="text-xs text-sidebar-foreground/40">Student Portal</p>
          </div>
        </div>

        <div className="relative z-10 mt-auto space-y-8">
          <div>
            <h2 className="text-3xl font-bold text-sidebar-foreground leading-tight">
              Learn to build<br />on the cloud.
            </h2>
            <p className="mt-3 text-sm text-sidebar-foreground/55 leading-relaxed">
              Complete weekly assignments, get feedback from your instructor, and track your AWS journey.
            </p>
          </div>

          <div className="space-y-3">
            {[
              { icon: Zap, text: 'Weekly hands-on assignments' },
              { icon: Cloud, text: 'Real AWS infrastructure' },
              { icon: GraduationCap, text: 'Instructor-graded feedback' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-sidebar-primary/25 flex items-center justify-center">
                  <Icon className="w-3.5 h-3.5 text-sidebar-primary" />
                </div>
                <span className="text-sm text-sidebar-foreground/65">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8 flex flex-col items-center gap-3">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground">AWS Learn</h1>
            <p className="text-sm text-muted-foreground mt-1">Student Portal</p>
          </div>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-6 text-center">
            <h2 className="text-xl font-semibold text-foreground">Welcome back</h2>
            <p className="text-sm text-muted-foreground mt-1">Sign in to your student account</p>
          </div>

          <Authenticator
            loginMechanisms={['email']}
            signUpAttributes={['email']}
            components={{
              Header() {
                return null;
              },
            }}
          />
        </div>
      </div>

      <style>{`
        [data-amplify-authenticator] {
          --amplify-components-authenticator-router-border-color: transparent;
          --amplify-components-authenticator-router-box-shadow: none;
          --amplify-components-button-primary-background-color: oklch(0.51 0.23 263);
          --amplify-components-button-primary-hover-background-color: oklch(0.45 0.22 263);
          --amplify-components-button-primary-active-background-color: oklch(0.42 0.22 263);
          --amplify-components-fieldcontrol-focus-box-shadow: 0 0 0 2px oklch(0.51 0.23 263 / 30%);
          --amplify-colors-border-focus: oklch(0.51 0.23 263);
          --amplify-colors-brand-primary-60: oklch(0.51 0.23 263);
          --amplify-colors-brand-primary-80: oklch(0.45 0.22 263);
          --amplify-colors-brand-primary-100: oklch(0.38 0.2 263);
          font-family: inherit;
        }
        [data-amplify-authenticator] [data-amplify-router] {
          border: 1px solid oklch(0.89 0.025 263);
          border-radius: 12px;
          box-shadow: 0 4px 24px oklch(0.51 0.23 263 / 8%), 0 1px 3px oklch(0 0 0 / 6%);
          padding: 8px;
          background: white;
        }
        [data-amplify-authenticator] input:focus {
          border-color: oklch(0.51 0.23 263) !important;
        }
      `}</style>
    </div>
  );
}
