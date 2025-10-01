import { MessageSquare, FileText, Users, Smartphone, Shield, Clock } from 'lucide-react';

const features = [
  {
    icon: MessageSquare,
    title: 'Real-time Communication',
    description: 'Built-in chat functionality allows tenants, supervisors, and technicians to communicate directly within tickets.',
  },
  {
    icon: FileText,
    title: 'Smart Ticket Management',
    description: 'Create, track, and manage maintenance requests with automated workflows and status updates.',
  },
  {
    icon: Users,
    title: 'Multi-role Support',
    description: 'Designed for tenants, facility managers, supervisors, technicians, and vendors with role-based access.',
  },
  {
    icon: Smartphone,
    title: 'Mobile First Design',
    description: 'Native mobile apps and responsive web interface ensure access from anywhere, on any device.',
  },
  {
    icon: Shield,
    title: 'Secure & Compliant',
    description: 'Enterprise-grade security with data encryption and compliance with industry standards.',
  },
  {
    icon: Clock,
    title: '24/7 Availability',
    description: 'Round-the-clock access to submit and track maintenance requests with automated notifications.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Powerful Features for Modern
            <span className="text-blue-600"> Facility Management</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Everything you need to streamline maintenance operations, improve tenant satisfaction,
            and reduce administrative overhead.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="bg-white p-8 rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300 group"
              >
                <div className="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors">
                  <Icon className="w-7 h-7 text-blue-600 group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Call to Action */}
        <div className="mt-16 text-center">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 md:p-12">
            <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
              Ready to Transform Your Facility Management?
            </h3>
            <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
              Join hundreds of property managers who have already streamlined their operations with Zariya.
            </p>
            <button
              onClick={() => {
                const element = document.getElementById('contact');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="bg-white text-blue-600 px-8 py-4 rounded-lg hover:bg-gray-100 transition-colors font-semibold text-lg"
            >
              Get Started Today
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}