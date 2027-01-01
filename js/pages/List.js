import { store } from "../main.js";
import { embed } from "../util.js";
import { score } from "../score.js";
import { fetchEditors, fetchList } from "../content.js";

import Spinner from "../components/Spinner.js";
import LevelAuthors from "../components/List/LevelAuthors.js";

const roleIconMap = {
    owner: "crown",
    admin: "user-gear",
    helper: "user-shield",
    dev: "code",
    trial: "user-lock",
};

export default {
    components: { Spinner, LevelAuthors },
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-list">
            <div class="list-container">
                <input
                    v-model="search"
                    type="text"
                    placeholder="🔍 Search level..."
                    style="width: 90%; margin: 12px auto 4px; display: block; padding: 10px 14px; border-radius: 8px; border: 1px solid rgba(128,128,128,0.35); background: transparent; color: inherit; font-family: inherit; font-size: 0.95rem;"
                />
                <table class="list" v-if="list">
                    <tr v-for="([level, err], i) in list" v-show="!search || (level?.name && level.name.toLowerCase().includes(search.toLowerCase()))">
                        <td class="rank">
                            <p v-if="i + 1 <= 1000" class="type-label-lg">#{{ i + 1 }}</p>
                            <p v-else class="type-label-lg">Legacy</p>
                        </td>
                        <td class="level" :class="{ 'active': selected == i, 'error': !level }">
                            <button @click="selected = i">
                                <span class="type-label-lg">{{ level?.name || \`Error (\${err}.json)\` }}</span>
                            </button>
                        </td>
                    </tr>
                </table>
            </div>
            <div class="level-container">
                <div class="level" v-if="level">
                    <h1>{{ level.name }}</h1>
                    <LevelAuthors :author="level.author" :creators="level.creators" :verifier="level.verifier"></LevelAuthors>
                    <iframe class="video" id="videoframe" :src="video" frameborder="0"></iframe>
                    <ul class="stats">
                        <li>
                            <div class="type-title-sm">Points when completed</div>
                            <p>{{ score(selected + 1, 100, level.percentToQualify) }}</p>
                        </li>
                                                <li>
                            <div class="type-title-sm">ID</div>
                                                       <p @click="navigator.clipboard.writeText(level.id); $event.target.innerText = 'Copied!'; setTimeout(() => $event.target.innerText = level.id, 1200)" style="cursor: pointer;" title="Click to copy ID">{{ level.id }}</p>

                        </li>
                        <li>
                            <div class="type-title-sm">Fps</div>
                            <p>{{ level.fps || '60' }}</p>
                        </li>
                    </ul>
                    <h2>Records</h2>
                    <p v-if="selected + 1 <= 75"><strong>{{ level.percentToQualify }}%</strong> or better to qualify</p>
                    <p v-else-if="selected +1 <= 150"><strong>100%</strong> or better to qualify</p>
                    <p v-else>This level does not accept new records.</p>
                    <table class="records">
                        <tr v-for="record in level.records" class="record">
                            <td class="percent">
                                <p>{{ record.percent }}%</p>
                            </td>
                            <td class="user">
                                <a :href="record.link" target="_blank" class="type-label-lg">{{ record.user }}</a>
                            </td>
                            <td class="mobile">
                                <img v-if="record.mobile" :src="\`/assets/phone-landscape\${store.dark ? '-dark' : ''}.svg\`" alt="Mobile">
                                                            </td>
                                <td class="hz">
                                    <p>{{ record.hz === 'CBF' ? 'CBF' : record.hz + 'Hz' }}</p>
                                </td>
                        </tr>
                    </table>
                </div>
                <div v-else class="level" style="height: 100%; justify-content: center; align-items: center;">
                    <p>(ノಠ益ಠ)ノ彡┻━┻</p>
                </div>
            </div>
            <div class="meta-container">
                <div class="meta">
                    <div class="errors" v-show="errors.length > 0">
                        <p class="error" v-for="error of errors">{{ error }}</p>
                    </div>
                    <div class="og">
                        <p class="type-label-md">Website layout made by <a href="https://tsl.pages.dev/" target="_blank">TheShittyList</a></p>
                    </div>
                    <template v-if="editors">
                        <h3>List Editors</h3>
                        <ol class="editors">
                            <li v-for="editor in editors">
                                <img :src="\`/assets/\${roleIconMap[editor.role]}\${store.dark ? '-dark' : ''}.svg\`" :alt="editor.role">
                                <a v-if="editor.link" class="type-label-lg link" target="_blank" :href="editor.link">{{ editor.name }}</a>
                                <p v-else>{{ editor.name }}</p>
                            </li>
                        </ol>
                    </template>
                    <h3>Submission Requirements</h3>
                    <p>
                        Achieved the record without using hacks (however, FPS bypass is allowed, up from 60fps to 480fps)
                    </p>
                    <p>
                        Achieved the record on the level that is listed on the site - please check the level ID before you submit a record
                    </p>
                    <p>
                        Has to have source audio in the video. Edited audio only does not count
                    </p>
                    <p>
                        The recording has to end minimum a bit after the last input
                    </p>
                    <p>
                        Do not use secret routes or bug routes
                    </p>
                    <p>
                        Do not use easy modes, only a record of the unmodified level qualifies
                    </p>
                    <p>
                        A REAL challenge must have to be up around 9 to 29 seconds (either you want only tiny or short length for your own level). However, it may seem like the Lip Spam "Challenge" List, but there is really much not a serious time limit rule for here. If there are levels that are over 30s long in the list, then they will be marked as red to indicate that they're over the 30 seconds mark for some players who view on this website
                    </p>
                    <p>
                        Click Between Frames (CBF) & Click Between Steps (CBS) / Click On Steps (COS) are allowed, as long as if you show us proof that you did either of them on uncut recorded level verifications and vaildated completions
                    </p>
                    <p>
                        Once a level falls onto the Legacy List, we accept records for it but you wont get any list points
                    </p>
                    <h3>Description</h3>
                    <p>
                        This is the Lip Spam Challenge List (LSCL), a community-run Geometry Dash list dedicated to documenting, ranking and celebrating some of the hardest lip spam challenges in the game. LSCL aims to bring together unusual, difficult and creative challenges that test the limits of lip spamming, while giving players a place to discover, compare and discuss them.
                    </p>
                    <p>
                        The list ranks the top 100 hardest lip spam challenges based on their overall difficulty, taking into consideration factors such as required input speed, consistency, endurance and the difficulty of maintaining lip buzzing throughout demanding parts of a level. Particular attention is given to intense wave, orb and other spam-heavy gameplay, where exceptionally fast and repeated inputs are needed to make progress.
                    </p>
                    <p>
                        For anyone unfamiliar with the term, lip spamming refers to buzzing your lips against an input device, such as a mouse or touchscreen, to rapidly register clicks or taps instead of using your fingers. While it is a rather unconventional and largely meme-like technique within gaming culture, it has developed into an interesting concept for creating and attempting challenges that demand unusually high input speeds.
                    </p>
                    <p>
                        LSCL is intended to be a place for the community to share these challenges, recognise difficult achievements and appreciate the creativity behind them. Whether you're here to discover new levels, follow the rankings, submit a challenge or simply see how far this unusual concept can go, you're welcome to be part of the list!
                    </p>
                    <p>
                        Have fun, and happy lip spamming!
                    </p>
                    <p>
                        List icon PFP by AngoPR.
                        Repository owned by AngoPR & ClawBuckle.
                    </p>
                    <h3>Important Notes</h3>
                    <p>
                        LSCL (or Lip Spam Challenge List) is a fan-made project and is not affiliated with, endorsed by, or associated with RobTopGames AB® in any way. This project operates independently, similar to other community-run lists such as TSL (The Shitty List) and TLL (The Layout List).
                    </p>
                    <p>
                        If you want to get Click Between Frames (CBF) in Geometry Dash to play our challenges that have the FPS count as that, you must install the Geode mod loader. Once Geode is installed, open the mods menu in the game, search for "Click Between Frames" by syzzi, and install it. This mod allows inputs between physics ticks to reduce input lag.
                    </p>
                </div>
            </div>
        </main>
    `,
    data: () => ({
        list: [],        
        search: "",
        editors: [],
        loading: true,
        selected: 0,
        errors: [],
        roleIconMap,
        store
    }),
    computed: {
        level() {
            return this.list[this.selected][0];
        },
        video() {
            if (!this.level.showcase) {
                return embed(this.level.verification);
            }

            return embed(
                this.toggledShowcase
                    ? this.level.showcase
                    : this.level.verification
            );
        },
    },
    async mounted() {
        // Hide loading spinner
        this.list = await fetchList();
        this.editors = await fetchEditors();

        // Error handling
        if (!this.list) {
            this.errors = [
                "Failed to load list. Retry in a few minutes or notify list staff.",
            ];
        } else {
            this.errors.push(
                ...this.list
                    .filter(([_, err]) => err)
                    .map(([_, err]) => {
                        return `Failed to load level. (${err}.json)`;
                    })
            );
            if (!this.editors) {
                this.errors.push("Failed to load list editors.");
            }
        }

        this.loading = false;
    },
    methods: {
        embed,
        score,
    },
};
