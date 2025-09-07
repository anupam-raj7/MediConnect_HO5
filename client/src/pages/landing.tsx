import { useState } from "react";
import { useLocation } from "wouter";
import { Heart, Calendar, FileText, CreditCard, Users, Shield, BarChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import SignInModal from "@/components/auth/sign-in-modal";
import SignUpModal from "@/components/auth/sign-up-modal";
import { useAuthContext } from "@/lib/auth";

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const [showSignIn, setShowSignIn] = useState(false);
  const [showSignUp, setShowSignUp] = useState(false);
  const { user } = useAuthContext();

  // Redirect to dashboard if already logged in
  if (user) {
    setLocation("/dashboard");
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="bg-white border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Heart className="w-8 h-8 text-primary" />
              <span className="text-xl font-bold text-foreground">MediCare Pro</span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</a>
              <a href="#about" className="text-muted-foreground hover:text-foreground transition-colors">About</a>
              <a href="#contact" className="text-muted-foreground hover:text-foreground transition-colors">Contact</a>
              <Button 
                onClick={() => setShowSignIn(true)}
                data-testid="button-sign-in"
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl font-bold text-foreground mb-6">
              Modern Healthcare 
              <span className="text-primary"> Management</span> Made Simple
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Streamline your medical practice with our comprehensive healthcare management system.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                onClick={() => setShowSignUp(true)}
                size="lg"
                data-testid="button-start-trial"
              >
                Start Free Trial
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                data-testid="button-watch-demo"
              >
                Watch Demo
              </Button>
            </div>
          </div>
          <div className="lg:block hidden">
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl p-8 shadow-2xl">
                <div className="bg-white rounded-lg p-6 shadow-lg">
                  <div className="flex items-center space-x-3 mb-4">
                    <Heart className="w-6 h-6 text-primary" />
                    <span className="font-semibold">Healthcare Dashboard</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <span className="text-sm">Today's Appointments</span>
                      <span className="font-bold text-blue-600">12</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <span className="text-sm">Patients Seen</span>
                      <span className="font-bold text-green-600">8</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                      <span className="text-sm">Pending Reviews</span>
                      <span className="font-bold text-orange-600">3</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">Everything You Need for Modern Healthcare</h2>
          <p className="text-xl text-muted-foreground">Comprehensive tools designed to improve patient care and streamline operations.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-card p-8 rounded-lg border border-border hover:shadow-lg transition-shadow">
            <div className="text-primary mb-4">
              <Calendar className="w-12 h-12" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Smart Scheduling</h3>
            <p className="text-muted-foreground">Advanced appointment scheduling with automated reminders and conflict detection.</p>
          </div>

          <div className="bg-card p-8 rounded-lg border border-border hover:shadow-lg transition-shadow">
            <div className="text-green-600 mb-4">
              <FileText className="w-12 h-12" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Digital Records</h3>
            <p className="text-muted-foreground">Secure electronic health records with instant access and comprehensive patient history.</p>
          </div>

          <div className="bg-card p-8 rounded-lg border border-border hover:shadow-lg transition-shadow">
            <div className="text-orange-600 mb-4">
              <CreditCard className="w-12 h-12" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Payment Processing</h3>
            <p className="text-muted-foreground">Integrated billing and payment processing with insurance claim management.</p>
          </div>

          <div className="bg-card p-8 rounded-lg border border-border hover:shadow-lg transition-shadow">
            <div className="text-purple-600 mb-4">
              <Users className="w-12 h-12" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Multi-Role Access</h3>
            <p className="text-muted-foreground">Role-based dashboards for doctors, patients, and front desk staff.</p>
          </div>

          <div className="bg-card p-8 rounded-lg border border-border hover:shadow-lg transition-shadow">
            <div className="text-green-600 mb-4">
              <Shield className="w-12 h-12" />
            </div>
            <h3 className="text-xl font-semibold mb-3">HIPAA Compliant</h3>
            <p className="text-muted-foreground">Enterprise-grade security with full HIPAA compliance and data encryption.</p>
          </div>

          <div className="bg-card p-8 rounded-lg border border-border hover:shadow-lg transition-shadow">
            <div className="text-blue-600 mb-4">
              <BarChart className="w-12 h-12" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Analytics & Reports</h3>
            <p className="text-muted-foreground">Comprehensive reporting and analytics to optimize practice performance.</p>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-muted rounded-3xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-3xl font-bold text-primary">10K+</div>
                  <div className="text-sm text-muted-foreground">Healthcare Providers</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-3xl font-bold text-green-600">1M+</div>
                  <div className="text-sm text-muted-foreground">Patients Served</div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-3xl font-bold text-orange-600">99.9%</div>
                  <div className="text-sm text-muted-foreground">Uptime</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-3xl font-bold text-purple-600">24/7</div>
                  <div className="text-sm text-muted-foreground">Support</div>
                </div>
              </div>
            </div>
          </div>
          <div>
            <h2 className="text-4xl font-bold text-foreground mb-6">Trusted by Healthcare Professionals</h2>
            <p className="text-lg text-muted-foreground mb-6">
              Over 10,000 healthcare providers trust MediCare Pro to manage their practices efficiently. 
              Our platform combines cutting-edge technology with intuitive design to deliver the best 
              possible experience for both healthcare providers and patients.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-foreground mb-4">Ready to Get Started?</h2>
          <p className="text-xl text-muted-foreground mb-8">Join thousands of healthcare professionals using MediCare Pro</p>
          <Button 
            onClick={() => setShowSignUp(true)}
            size="lg"
            data-testid="button-start-trial-footer"
          >
            Start Your Free Trial
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-primary-foreground py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Heart className="w-8 h-8 text-primary" />
                <span className="text-xl font-bold">MediCare Pro</span>
              </div>
              <p className="text-gray-300">Modern healthcare management made simple.</p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Integrations</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API Reference</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Status</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-700 text-center text-gray-300">
            <p>&copy; 2024 MediCare Pro. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SignInModal 
        open={showSignIn} 
        onOpenChange={setShowSignIn}
        onShowSignUp={() => {
          setShowSignIn(false);
          setShowSignUp(true);
        }}
      />
      <SignUpModal 
        open={showSignUp} 
        onOpenChange={setShowSignUp}
        onShowSignIn={() => {
          setShowSignUp(false);
          setShowSignIn(true);
        }}
      />
    </div>
  );
}
