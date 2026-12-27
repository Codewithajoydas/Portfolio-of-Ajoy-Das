"use client";
import React from "react";
import { motion } from "motion/react";
import { Pacifico } from "next/font/google";
const pacifico = Pacifico({
  variable: "--font-pacifico",
  subsets: ["latin"],
  weight: "400",
});
export default function AnimatinetTitle() {
    return (
        <motion.h1
            className={`text-4xl ${pacifico.className}`}
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            animate={{ clipPath: "inset(0 0% 0 0)" }}
            transition={{
                duration: 4.6,
                ease: [0.22, 1, 0.36, 1], // Smooth custom cubic-bezier ease-out
                delay: 0.2,
            }}
        >
            Codewithajoydas
        </motion.h1>
    );
}
