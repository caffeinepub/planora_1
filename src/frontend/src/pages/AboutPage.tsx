import { BookOpen, Heart, Leaf } from "lucide-react";
import { motion } from "motion/react";

export function AboutPage() {
  return (
    <main>
      <section className="bg-muted/40 py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-3">
              Our Story
            </p>
            <h1 className="font-display text-5xl font-bold mb-6 leading-tight">
              Made with intention,
              <br />
              <em style={{ fontStyle: "italic" }}>designed with love.</em>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Planora was born from a simple belief: the right planner changes
              everything. We believe that when your tools are beautiful,
              planning becomes a ritual — not a chore.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
            <img
              src="/assets/generated/planora-hero.dim_1200x600.jpg"
              alt="Planora products"
              className="rounded-2xl shadow-warm-lg object-cover w-full h-80"
            />
          </div>
          <div className="space-y-6">
            {[
              {
                icon: Heart,
                title: "Crafted with Care",
                desc: "Every product is designed by stationery enthusiasts who believe form and function are inseparable.",
              },
              {
                icon: BookOpen,
                title: "Journals for Every Journey",
                desc: "From daily gratitude logs to ambitious yearly goal planners — we have a companion for every chapter.",
              },
              {
                icon: Leaf,
                title: "Sustainably Made",
                desc: "Our physical products use FSC-certified paper and eco-conscious packaging to reduce our footprint.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex gap-4"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <item.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold mb-1">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
