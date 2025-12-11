"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ArrowRight } from 'lucide-react'
import { EnhancedMeshBackground } from "./enhanced-mesh-background"

export function CTASection() {
  const processes = [
    { number: "01", title: "Prepare", description: "Comprehensive study materials and practice tests" },
    { number: "02", title: "Validate", description: "Real-time performance tracking and analytics" },
    { number: "03", title: "Succeed", description: "Achieve DGCA certification with confidence" },
    { number: "04", title: "Advance", description: "Continue with advanced aviation modules" },
  ]

  return (
    <section className="relative py-20 bg-black">
      <EnhancedMeshBackground />
      <div className="absolute inset-0 bg-black/50" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="text-center space-y-8 mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center justify-center space-x-2 text-yellow-400 text-xs font-semibold mb-6 tracking-widest uppercase">
              <div className="w-8 h-0.5 bg-yellow-400" />
              <span style={{ fontFamily: "'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif" }}>Your Aviation Journey</span>
              <div className="w-8 h-0.5 bg-yellow-400" />
            </div>
            <h2
              className="text-3xl lg:text-4xl font-bold text-white mb-6 tracking-tight leading-tight"
              style={{ fontFamily: "'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif" }}
            >
              Prepare. Validate.
              <br />
              <span className="text-yellow-400">Succeed.</span>
            </h2>
            <p
              className="text-gray-300 text-lg font-medium max-w-2xl mx-auto leading-relaxed"
              style={{ fontFamily: "'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif" }}
            >
              Join over 10,000 successful pilots and AME professionals who trusted AltitudePrep for their DGCA examination preparation.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button
              size="lg"
              className="bg-yellow-400 text-black hover:bg-yellow-500 px-6 font-semibold text-base shadow-lg shadow-yellow-400/20"
              style={{ fontFamily: "'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif" }}
            >
              Start Free Trial
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black bg-transparent backdrop-blur-sm font-semibold text-base"
              style={{ fontFamily: "'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif" }}
            >
              View Pricing Plans
            </Button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
          className="grid md:grid-cols-4 gap-6"
        >
          {processes.map((process, index) => (
            <div key={process.number} className="text-center group relative">
              <div className="bg-black/70 backdrop-blur-sm border border-yellow-400/30 p-6 rounded-lg hover:border-yellow-400/50 transition-all duration-300">
                <div
                  className="text-yellow-400 text-base font-bold border border-yellow-400/40 px-3 py-2 rounded inline-block mb-4 group-hover:border-yellow-400/70 transition-colors tabular-nums"
                  style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}
                >
                  {process.number}
                </div>
                <h3
                  className="text-white text-lg font-semibold mb-2 group-hover:text-yellow-400 transition-colors"
                  style={{ fontFamily: "'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif" }}
                >
                  {process.title}
                </h3>
                <p
                  className="text-gray-400 text-sm font-medium leading-relaxed"
                  style={{ fontFamily: "'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif" }}
                >
                  {process.description}
                </p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
