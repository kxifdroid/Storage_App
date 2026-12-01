import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Chart } from "@/components/Chart";
import { FormattedDateTime } from "@/components/FormattedDateTime";
import { Button } from "@/components/ui/button";
import {
  cn,
  convertFileSize,
  getFileIcon,
  getFileTypesParams,
  getUsageSummary,
} from "@/app/lib/utils";
import { navItems, sortTypes } from "@/constants";

const MB = 1024 * 1024;

const sampleFiles = [
  {
    name: "Project brief.pdf",
    type: "document",
    extension: "pdf",
    size: 2.4 * MB,
    date: "2026-06-18T10:30:00Z",
  },
  {
    name: "Cover artwork.svg",
    type: "image",
    extension: "svg",
    size: 0.8 * MB,
    date: "2026-06-17T14:15:00Z",
  },
  {
    name: "Product walkthrough.mp4",
    type: "video",
    extension: "mp4",
    size: 128 * MB,
    date: "2026-06-16T09:00:00Z",
  },
  {
    name: "Meeting notes.docx",
    type: "document",
    extension: "docx",
    size: 0.3 * MB,
    date: "2026-06-15T11:45:00Z",
  },
  {
    name: "Interview recording.mp3",
    type: "audio",
    extension: "mp3",
    size: 24 * MB,
    date: "2026-06-14T15:00:00Z",
  },
  {
    name: "Project archive.zip",
    type: "other",
    extension: "zip",
    size: 36 * MB,
    date: "2026-06-12T10:00:00Z",
  },
] as const;

const sumSize = (files: readonly (typeof sampleFiles)[number][]) =>
  files.reduce((total, file) => total + file.size, 0);

const usageFor = (type: FileType) => {
  const files = sampleFiles.filter((file) => file.type === type);
  return { size: sumSize(files), latestDate: files[0]?.date ?? "" };
};

const used = sumSize(sampleFiles);
const usageSummary = getUsageSummary({
  document: usageFor("document"),
  image: usageFor("image"),
  audio: usageFor("audio"),
  video: usageFor("video"),
  other: usageFor("other"),
  used,
  all: 2 * 1024 * MB,
});

const sampleSorters: Record<
  string,
  (a: (typeof sampleFiles)[number], b: (typeof sampleFiles)[number]) => number
> = {
  "$createdAt-desc": (a, b) => b.date.localeCompare(a.date),
  "$createdAt-asc": (a, b) => a.date.localeCompare(b.date),
  "name-asc": (a, b) => a.name.localeCompare(b.name),
  "name-desc": (a, b) => b.name.localeCompare(a.name),
  "size-asc": (a, b) => a.size - b.size,
  "size-desc": (a, b) => b.size - a.size,
};

const guestHref = (url: string) => (url === "/" ? "/guest" : `/guest${url}`);

export default async function GuestPage({
  params,
  searchParams,
}: {
  params: Promise<{ category?: string[] }>;
  searchParams: Promise<{
    query?: string | string[];
    sort?: string | string[];
  }>;
}) {
  const { category = [] } = await params;
  const { query, sort } = await searchParams;
  const path = category.length ? `/${category.join("/")}` : "/";
  const current = navItems.find((item) => item.url === path);
  if (!current) notFound();

  const search = typeof query === "string" ? query.trim() : "";
  const selectedSort =
    sortTypes.find((option) => option.value === sort) ?? sortTypes[0];
  const isDashboard = path === "/" && !search;
  const types = getFileTypesParams(category[0] ?? "");
  const files = sampleFiles
    .filter(
      (file) =>
        (path === "/" || types.includes(file.type)) &&
        file.name.toLowerCase().includes(search.toLowerCase()),
    )
    .sort(sampleSorters[selectedSort.value]);

  const navigation = (mobile: boolean) => (
    <nav
      aria-label={mobile ? "Guest categories" : "Guest navigation"}
      className={
        mobile
          ? "flex gap-2 overflow-x-auto px-5 pb-3 sm:hidden"
          : "sidebar-nav flex flex-col gap-4"
      }
    >
      {navItems.map(({ name, icon, url }) => (
        <Link
          key={url}
          href={guestHref(url)}
          aria-current={url === path ? "page" : undefined}
          aria-label={name}
          className={cn(
            mobile
              ? "shrink-0 rounded-full px-3 py-2 text-sm text-light-100"
              : "sidebar-nav-item",
            url === path && "shad-active",
          )}
        >
          {!mobile && (
            <Image
              src={icon}
              alt=""
              width={24}
              height={24}
              className={cn("nav-icon", url === path && "nav-icon-active")}
            />
          )}
          <span className={mobile ? undefined : "hidden lg:block"}>{name}</span>
        </Link>
      ))}
    </nav>
  );

  return (
    <main className="flex h-dvh text-light-100">
      <aside className="sidebar">
        <Link href="/guest" aria-label="StoreIt guest dashboard">
          <Image
            src="/assets/icons/logo-full-brand.svg"
            alt="StoreIt"
            width={160}
            height={50}
            className="hidden h-auto lg:block"
          />
          <Image
            src="/assets/icons/logo-brand.svg"
            alt="StoreIt"
            width={52}
            height={52}
            className="lg:hidden"
          />
        </Link>
        {navigation(false)}
        <Image
          src="/assets/images/files-2.png"
          alt=""
          width={506}
          height={418}
          className="hidden w-full lg:block"
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 p-5 lg:py-7">
          <Link
            href="/guest"
            className="sm:hidden"
            aria-label="StoreIt guest dashboard"
          >
            <Image
              src="/assets/icons/logo-full-brand.svg"
              alt="StoreIt"
              width={120}
              height={40}
              className="h-auto"
            />
          </Link>
          <form
            action={guestHref(path)}
            method="get"
            className="order-3 flex h-[52px] basis-full items-center gap-3 rounded-full px-4 shadow-drop-3 sm:order-none sm:max-w-md sm:flex-1"
          >
            <input
              key={search}
              type="search"
              name="query"
              aria-label="Search sample files"
              placeholder="Search sample files"
              defaultValue={search}
              className="min-w-0 flex-1 bg-transparent px-2 text-sm"
            />
            <button
              type="submit"
              aria-label="Search"
              className="rounded-full p-2"
            >
              <Image
                src="/assets/icons/search.svg"
                alt=""
                width={24}
                height={24}
              />
            </button>
          </form>
          <Button asChild className="shad-primary-btn px-5">
            <Link href="/sign-in">Sign in</Link>
          </Button>
        </header>
        {navigation(true)}

        <div className="main-content">
          <div className="mx-auto mb-6 max-w-7xl rounded-[20px] bg-white px-5 py-4">
            <p className="subtitle-2">Guest workspace</p>
            <p className="body-2 mt-1">
              Browse sample files in read-only mode. Sign in to upload and
              manage your own files.
            </p>
          </div>

          {isDashboard ? (
            <div className="dashboard-container">
              <section aria-label="Sample storage usage">
                <Chart used={used} />
                <div className="dashboard-summary-list">
                  {usageSummary.map((summary) => (
                    <Link
                      href={guestHref(summary.url)}
                      key={summary.title}
                      className="dashboard-summary-card"
                    >
                      <div className="flex justify-between gap-3">
                        <Image
                          src={summary.icon}
                          width={100}
                          height={100}
                          alt=""
                          className="summary-type-icon"
                        />
                        <p className="summary-type-size">
                          {convertFileSize(summary.size)}
                        </p>
                      </div>
                      <h2 className="summary-type-title mt-4">
                        {summary.title}
                      </h2>
                      <FormattedDateTime
                        date={summary.latestDate}
                        className="mt-2 text-center"
                      />
                    </Link>
                  ))}
                </div>
              </section>
              <section className="dashboard-recent-files">
                <h1 className="h3 xl:h2">Recent sample files</h1>
                <SampleFiles files={files} />
              </section>
            </div>
          ) : (
            <section className="dashboard-recent-files mx-auto max-w-7xl !h-auto">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="h3 xl:h2">
                  {search ? `Search results for “${search}”` : current.name}
                </h1>
                <form
                  action={guestHref(path)}
                  method="get"
                  className="flex flex-wrap items-center gap-2 text-sm"
                >
                  {search && (
                    <input type="hidden" name="query" value={search} />
                  )}
                  <label htmlFor="guest-sort">Sort by</label>
                  <select
                    key={selectedSort.value}
                    id="guest-sort"
                    name="sort"
                    defaultValue={selectedSort.value}
                    className="rounded-full border px-3 py-2"
                  >
                    {sortTypes.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <Button
                    type="submit"
                    variant="outline"
                    className="rounded-full"
                  >
                    Apply
                  </Button>
                </form>
              </div>
              <SampleFiles files={files} />
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

function SampleFiles({
  files,
}: {
  files: readonly (typeof sampleFiles)[number][];
}) {
  if (files.length === 0)
    return <p className="mt-6 text-sm">No sample files match your search.</p>;

  return (
    <ul className="mt-5 divide-y divide-light-400">
      {files.map((file) => (
        <li key={file.name} className="flex items-center gap-3 py-3">
          <Image
            src={getFileIcon(file.extension, file.type)}
            alt=""
            width={36}
            height={36}
            className="shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="subtitle-2 break-words">{file.name}</p>
            <FormattedDateTime date={file.date} className="caption" />
          </div>
          <span className="shrink-0 text-sm">{convertFileSize(file.size)}</span>
        </li>
      ))}
    </ul>
  );
}
