import { memo } from "react";
import {
  ExternalLink,
  Download,
  Play,
  MoreHorizontal,
  X,
  MonitorPlay,
  RotateCcw,
  CirclePlay,
  Undo2,
  Redo2,
  Star,
  Braces,
  History,
} from "lucide-react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/shared/shadcn/ui/popover";
import { SlidesIcon } from "./SlidesIcon";
import { PptxIcon } from "./PptxIcon";
import { PdfIcon } from "./PdfIcon";
import { GoogleSlidesIcon } from "./GoogleSlidesIcon";
import { GoogleDriveIcon } from "./GoogleDriveIcon";
import { OneDriveIcon } from "./OneDriveIcon";

const menuItemClass =
  "flex items-center gap-3 w-full px-3 py-2.5 text-sm text-foreground hover:bg-accent rounded-md transition-colors";

const disabledMenuItemClass =
  "flex items-center gap-3 w-full px-3 py-2.5 text-sm text-muted-foreground hover:bg-accent rounded-md transition-colors";

export const SlidesHeader = memo<{
  title: string;
  onClose?: () => void;
  onPresenterView?: () => void;
  onStartFromBeginning?: () => void;
  onStartFromCurrent?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
}>(({ title, onClose, onPresenterView, onStartFromBeginning, onStartFromCurrent, onUndo, onRedo, canUndo, canRedo }) => (
  <div className="px-4 py-3 flex items-center justify-between flex-shrink-0 border-b border-border">
    <div className="flex flex-row gap-2 items-center truncate">
      <div className="flex-shrink-0">
        <SlidesIcon />
      </div>
      <div className="truncate flex flex-col">
        <span
          className="truncate text-sm font-medium text-foreground"
          title={title}
        >
          {title}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          Last modified: 22 hours ago
        </span>
      </div>
    </div>
    <div className="flex items-center gap-2 select-none">
      <div className="flex items-center gap-2">
        <div
          className="flex h-7 w-7 items-center justify-center cursor-pointer rounded-md hover:bg-accent"
          title="Share"
        >
          <ExternalLink className="size-[18px] text-muted-foreground" />
        </div>

        {/* Download popover */}
        <Popover openOnHover openDelay={100} closeDelay={250}>
          <PopoverTrigger asChild>
            <div
              className="flex h-7 w-7 items-center justify-center cursor-pointer rounded-md hover:bg-accent"
              title="Download"
            >
              <Download className="size-[18px] text-muted-foreground" />
            </div>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[300px] p-1 z-[200]">
            <button className={menuItemClass}>
              <PptxIcon />
              PPTX
            </button>
            <button className={menuItemClass}>
              <PdfIcon />
              PDF
            </button>
            <button className={menuItemClass}>
              <GoogleSlidesIcon />
              Convert to Google Slides
            </button>
            <button className={menuItemClass}>
              <GoogleDriveIcon />
              Save to Google Drive
            </button>
            <button className={menuItemClass}>
              <OneDriveIcon />
              Save to OneDrive (personal)
            </button>
            <button className={menuItemClass}>
              <OneDriveIcon />
              Save to OneDrive (work/school)
            </button>
          </PopoverContent>
        </Popover>

        {/* Present popover */}
        <Popover openOnHover openDelay={100} closeDelay={250}>
          <PopoverTrigger asChild>
            <div
              className="flex h-7 w-7 items-center justify-center cursor-pointer rounded-md hover:bg-accent"
              title="Present"
            >
              <Play className="size-[18px] text-muted-foreground" />
            </div>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[220px] p-1 z-[200]">
            <button
              className={menuItemClass}
              onClick={onPresenterView}
            >
              <MonitorPlay className="size-[18px] text-muted-foreground" />
              Presenter view
            </button>
            <button
              className={menuItemClass}
              onClick={onStartFromBeginning}
            >
              <RotateCcw className="size-[18px] text-muted-foreground" />
              Start from beginning
            </button>
            <button
              className={menuItemClass}
              onClick={onStartFromCurrent}
            >
              <CirclePlay className="size-[18px] text-muted-foreground" />
              Start from current slide
            </button>
          </PopoverContent>
        </Popover>
      </div>
      <div className="flex items-center gap-2">
        {/* More popover */}
        <Popover>
          <PopoverTrigger asChild>
            <div
              className="flex h-7 w-7 items-center justify-center cursor-pointer rounded-md hover:bg-accent"
              title="More"
            >
              <MoreHorizontal className="size-[18px] text-muted-foreground" />
            </div>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[280px] p-1 z-[200]">
            <button
              className={canUndo ? menuItemClass : disabledMenuItemClass}
              onClick={onUndo}
              disabled={!canUndo}
            >
              <Undo2 className="size-[18px]" />
              <span className="flex-1 text-left">Undo</span>
              <kbd className="text-xs text-muted-foreground">&#8984; Z</kbd>
            </button>
            <button
              className={canRedo ? menuItemClass : disabledMenuItemClass}
              onClick={onRedo}
              disabled={!canRedo}
            >
              <Redo2 className="size-[18px]" />
              <span className="flex-1 text-left">Redo</span>
              <kbd className="text-xs text-muted-foreground">&#8984; &#8679; Z</kbd>
            </button>
            <div className="my-1 border-t border-border" />
            <button className={menuItemClass}>
              <Star className="size-[18px] text-muted-foreground" />
              Add to favorite
            </button>
            <button className={menuItemClass}>
              <Braces className="size-[18px] text-muted-foreground" />
              Code
            </button>
            <button className={menuItemClass}>
              <History className="size-[18px] text-muted-foreground" />
              History
            </button>
            <div className="my-1 border-t border-border" />
            <button className={menuItemClass}>
              <GoogleSlidesIcon />
              Edit in Google Slides
            </button>
          </PopoverContent>
        </Popover>
        {onClose && (
          <div
            className="flex h-7 w-7 items-center justify-center cursor-pointer rounded-md hover:bg-accent"
            title="Close"
            onClick={onClose}
          >
            <X className="size-5 text-muted-foreground" />
          </div>
        )}
      </div>
    </div>
  </div>
));
SlidesHeader.displayName = "SlidesHeader";
