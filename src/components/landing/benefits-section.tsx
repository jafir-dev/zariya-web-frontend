import { Building, Users, Wrench, TrendingUp, MessageCircle, Award } from 'lucide-react';

const userRoles = [
  {
    icon: Building,
    title: 'Tenants',
    description: 'Submit requests instantly, track progress, and communicate directly with maintenance teams.',
    benefits: [
      'Easy ticket creation with photos and videos',
      'Real-time status updates and notifications',
      'Direct chat with assigned technicians',
      'Mobile app for on-the-go access'
    ]
  },
  {
    icon: Users,
    title: 'Facility Managers',
    description: 'Oversee all operations, manage vendors, and ensure efficient resource allocation.',
    benefits: [
      'Centralized dashboard for all properties',
      'Vendor management and assignment',
      'Analytics and reporting insights',
      'Budget tracking and quote approvals'
    ]
  },
  {
    icon: Wrench,
    title: 'Technicians',
    description: 'Receive assignments, update status, and communicate with stakeholders efficiently.',
    benefits: [
      'Mobile-optimized work management',
      'Before/after photo documentation',
      'OTP-based job completion verification',
      'Integrated chat and notifications'
    ]
  }
];

const platformBenefits = [
  {
    icon: TrendingUp,
    title: 'Increase Efficiency',
    description: 'Reduce ticket resolution time by 60% with automated workflows and smart assignments.'
  },
  {
    icon: MessageCircle,
    title: 'Improve Communication',
    description: 'Eliminate miscommunication with integrated chat and real-time notifications.'
  },
  {
    icon: Award,
    title: 'Boost Satisfaction',
    description: 'Achieve 95%+ tenant satisfaction with transparent processes and timely resolutions.'
  }
];

export function BenefitsSection() {
  return (
    <section id="benefits" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Benefits for Every
            <span className="text-blue-600"> User Role</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Zariya is designed to serve the unique needs of each stakeholder in the facility management ecosystem.
          </p>
        </div>

        {/* User Roles Benefits */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20">
          {userRoles.map((role, index) => {
            const Icon = role.icon;
            return (
              <div
                key={index}
                className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100"
              >
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
                  <Icon className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  {role.title}
                </h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  {role.description}
                </p>
                <ul className="space-y-3">
                  {role.benefits.map((benefit, benefitIndex) => (
                    <li key={benefitIndex} className="flex items-start">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      <span className="text-gray-700">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Platform Benefits */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-8 md:p-12 text-white">
          <div className="text-center mb-12">
            <h3 className="text-3xl md:text-4xl font-bold mb-4">
              Platform-Wide Benefits
            </h3>
            <p className="text-blue-100 text-lg max-w-2xl mx-auto">
              Experience transformative improvements across your entire facility management operation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {platformBenefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="text-xl font-bold text-white mb-3">
                    {benefit.title}
                  </h4>
                  <p className="text-blue-100 leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}