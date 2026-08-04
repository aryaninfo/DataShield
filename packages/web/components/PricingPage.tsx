import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Shield, Zap, Crown } from "lucide-react";

interface PricingPageProps {
  onBack: () => void;
}

const PricingPage: React.FC<PricingPageProps> = ({ onBack }) => {
  const plans = [
    {
      name: "Free",
      price: "$0",
      period: "/month",
      description: "Perfect for personal use",
      features: [
        "Up to 100 scans per month",
        "Basic threat detection",
        "Browser extension access",
        "Community support"
      ],
      icon: Shield,
      popular: false,
      buttonText: "Get Started",
      buttonVariant: "outline" as const
    },
    {
      name: "Pro",
      price: "$9.99",
      period: "/month",
      description: "For professionals and small teams",
      features: [
        "Unlimited scans",
        "Advanced AI detection",
        "Real-time monitoring",
        "Priority support",
        "Custom reports",
        "API access"
      ],
      icon: Zap,
      popular: true,
      buttonText: "Start Pro Trial",
      buttonVariant: "neon" as const
    },
    {
      name: "Enterprise",
      price: "$29.99",
      period: "/month",
      description: "For large organizations",
      features: [
        "Everything in Pro",
        "Dedicated support",
        "Custom integrations",
        "Advanced analytics",
        "SLA guarantee",
        "On-premise deployment"
      ],
      icon: Crown,
      popular: false,
      buttonText: "Contact Sales",
      buttonVariant: "default" as const
    }
  ];

  return (
    <div className="min-h-screen relative">
      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="mb-8">
          <Button variant="outline" onClick={onBack} className="mb-4 hover:bg-primary/10 hover:border-primary/50 transition-all duration-200">
            ← Back to Dashboard
          </Button>
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-4 animate-fade-in">Choose Your Plan</h1>
            <p className="text-xl text-muted-foreground animate-fade-in" style={{ animationDelay: "100ms" }}>
              Select the perfect plan for your cybersecurity needs
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => {
            const IconComponent = plan.icon;
            return (
              <Card
                key={plan.name}
                className={`bg-card border-border hover:scale-105 hover:shadow-lg transition-all duration-300 animate-scale-in relative ${
                  plan.popular ? 'border-primary shadow-glow-purple' : ''
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}

                <CardHeader className="text-center pb-4">
                  <div className="flex justify-center mb-4">
                    <IconComponent className={`w-12 h-12 ${plan.popular ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                  <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold text-primary">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                  <CardDescription className="mt-2">{plan.description}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center gap-3 animate-fade-in" style={{ animationDelay: `${(index * 100) + (featureIndex * 50)}ms` }}>
                        <Check className="w-5 h-5 text-safe flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    variant={plan.buttonVariant}
                    className="w-full mt-6 hover:scale-105 transition-all duration-200"
                    size="lg"
                  >
                    {plan.buttonText}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center mt-12 animate-fade-in" style={{ animationDelay: "500ms" }}>
          <p className="text-muted-foreground mb-4">
            All plans include our core security features and 24/7 monitoring
          </p>
          <p className="text-sm text-muted-foreground">
            Need a custom plan? <a href="#" className="text-primary hover:underline">Contact our sales team</a>
          </p>
        </div>
      </div>

      {/* Matrix Rain Effect Background */}
      <div className="fixed inset-0 pointer-events-none opacity-5 z-0">
        <div className="matrix-bg h-full w-full" />
      </div>
    </div>
  );
};

export default PricingPage;
