
"use client";

import BrainDumpComponent from "@/components/app/brain-dump";
import { Card, CardContent } from "@/components/ui/card";


export default function BrainDumpPage() {

    return (
        <>
            <header className="flex items-center justify-between p-2 md:p-4 border-b gap-2 bg-background">
                <div className="flex items-center gap-2">
                    <h1 className="text-2xl md:text-3xl font-headline text-foreground/90">Brain Dump</h1>
                </div>
            </header>
            <div className="flex-1 overflow-y-auto p-2 sm:p-6">
                <div className="mx-auto max-w-2xl h-full">
                    <BrainDumpComponent />
                </div>
            </div>
        </>
  );
}
