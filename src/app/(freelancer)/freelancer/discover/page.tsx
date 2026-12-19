"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, MapPin, Search } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { LoadingState, EmptyState } from "@/components/shared/StatusState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import type { AgencyProfile } from "@/types";

export default function DiscoverAgenciesPage() {
  const [agencies, setAgencies] = useState<AgencyProfile[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getAgencies()
      .then(setAgencies)
      .catch(() => setError("Unable to load agencies. Please refresh."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = agencies.filter(
    (a) =>
      a.name.toLowerCase().includes(query.toLowerCase()) ||
      a.specialties.some((s) => s.toLowerCase().includes(query.toLowerCase())),
  );

  return (
    <AppShell
      role="freelancer"
      title="Discover Agencies"
      subtitle="Find agencies and join their talent communities"
    >
      <div className="mb-6 relative max-w-md">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <Input
          className="pl-9"
          placeholder="Search agencies or specialties..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {loading ? (
        <LoadingState rows={3} />
      ) : filtered.length === 0 ? (
        <EmptyState title={error || "No matching agencies"} description="Try clearing your search filter." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((agency) => (
            <Card key={agency.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-1.5">
                    {agency.name}
                    {agency.verified && <CheckCircle2 className="h-4 w-4 text-blue-600" />}
                  </CardTitle>
                  {agency.activeProjectsCount > 0 && (
                    <Badge variant="default">{agency.activeProjectsCount} active projects</Badge>
                  )}
                </div>
                <p className="text-sm text-slate-600">{agency.tagline}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {agency.location}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {agency.specialties.map((s) => (
                    <Badge key={s} variant="blue">
                      {s}
                    </Badge>
                  ))}
                </div>
                <Link href="/freelancer/communities" className="block">
                  <Button variant="outline" size="sm" className="w-full">
                    View Agency Community
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
