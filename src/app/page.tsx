import { otherGear } from "@/brain/gear";
import { suggestOrder } from "@/brain/order";
import { suggestTips } from "@/brain/tips";
import { SetScreen } from "@/frontend/SetScreen";
import { testPlaylist } from "@/shared/testPlaylist";

// Shows the made-up playlist until real playlists are connected (step 7).
export default function Home() {
  const { songs } = suggestOrder({ songs: testPlaylist, shape: "slow-build" });
  // Nobody has picked a board yet, so tips use only controls that every board has.
  const tips = suggestTips(songs, { gear: otherGear() });
  return <SetScreen name="Made-up playlist" songs={songs} tips={tips} />;
}
