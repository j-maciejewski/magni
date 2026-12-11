/**
 * Demo clips per MuscleWiki slug, as [video, poster] file names in the order
 * the page lists them (a front and a side angle). Read from each exercise
 * page; clips MuscleWiki answers with 403 are left out. Exercises without a
 * page keep their photos only.
 */
export const MUSCLEWIKI_VIDEO_URL = "https://musclewiki.com/api-next/videos/";
export const MUSCLEWIKI_POSTER_URL = "https://musclewiki.com/api-next/images/";

export const exerciseVideos: Record<string, [video: string, poster: string][]> =
  {
    "barbell-bench-press": [
      [
        "male-barbell-bench-press-front.mp4",
        "og-male-barbell-bench-press-front.jpg",
      ],
      [
        "male-barbell-bench-press-side_KciuhbB.mp4",
        "og-male-barbell-bench-press-side_KciuhbB.jpg",
      ],
    ],
    "barbell-bent-over-row": [
      [
        "male-barbell-bent-over-row-front.mp4",
        "og-male-barbell-bent-over-row-front.jpg",
      ],
      [
        "male-barbell-bent-over-row-side.mp4",
        "og-male-barbell-bent-over-row-side.jpg",
      ],
    ],
    "barbell-clean-and-jerk": [
      [
        "male-Barbell-barbell-clean-and-jerk-front.mp4",
        "og-male-Barbell-barbell-clean-and-jerk-front.jpg",
      ],
    ],
    "barbell-close-grip-bench-press": [
      [
        "male-Barbell-barbell-close-grip-bench-press-side.mp4",
        "og-male-Barbell-barbell-close-grip-bench-press-side.jpg",
      ],
      [
        "male-Barbell-barbell-close-grip-bench-press-front.mp4",
        "og-male-Barbell-barbell-close-grip-bench-press-front.jpg",
      ],
    ],
    "barbell-curl": [
      [
        "male-Barbell-barbell-curl-front.mp4",
        "og-male-Barbell-barbell-curl-front.jpg",
      ],
      [
        "male-Barbell-barbell-curl-side.mp4",
        "og-male-Barbell-barbell-curl-side.jpg",
      ],
    ],
    "barbell-deadlift": [
      [
        "male-Barbell-barbell-deadlift-front.mp4",
        "og-male-Barbell-barbell-deadlift-front.jpg",
      ],
      [
        "male-Barbell-barbell-deadlift-side.mp4",
        "og-male-Barbell-barbell-deadlift-side.jpg",
      ],
    ],
    "barbell-decline-bench-press": [
      [
        "male-Barbell-barbell-decline-bench-press-front.mp4",
        "og-male-Barbell-barbell-decline-bench-press-front.jpg",
      ],
    ],
    "barbell-drag-curl": [
      [
        "male-Barbell-barbell-drag-curl-side.mp4",
        "og-male-Barbell-barbell-drag-curl-side.jpg",
      ],
      [
        "male-Barbell-barbell-drag-curl-front.mp4",
        "og-male-Barbell-barbell-drag-curl-front.jpg",
      ],
    ],
    "barbell-floor-press": [
      [
        "male-Barbell-barbell-floor-press-side.mp4",
        "og-male-Barbell-barbell-floor-press-side.jpg",
      ],
      [
        "male-Barbell-barbell-floor-press-front.mp4",
        "og-male-Barbell-barbell-floor-press-front.jpg",
      ],
    ],
    "barbell-forward-lunge": [
      [
        "male-barbell-forward-lunge-front.mp4",
        "og-male-barbell-forward-lunge-front.jpg",
      ],
      [
        "male-barbell-forward-lunge-side.mp4",
        "og-male-barbell-forward-lunge-side.jpg",
      ],
    ],
    "barbell-glute-bridge": [
      [
        "male-barbell-glute-bridge-front.mp4",
        "og-male-barbell-glute-bridge-front.jpg",
      ],
      [
        "male-barbell-glute-bridge-side.mp4",
        "og-male-barbell-glute-bridge-side.jpg",
      ],
    ],
    "barbell-hip-thrust": [
      [
        "male-Barbell-barbell-hip-thrust-front.mp4",
        "og-male-Barbell-barbell-hip-thrust-front.jpg",
      ],
      [
        "male-Barbell-barbell-hip-thrust-side.mp4",
        "og-male-Barbell-barbell-hip-thrust-side.jpg",
      ],
    ],
    "barbell-incline-bench-press": [
      [
        "male-Barbell-barbell-incline-bench-press-front.mp4",
        "og-male-Barbell-barbell-incline-bench-press-front.jpg",
      ],
      [
        "male-Barbell-barbell-incline-bench-press-side.mp4",
        "og-male-Barbell-barbell-incline-bench-press-side.jpg",
      ],
    ],
    "barbell-j-m-press": [
      [
        "male-Barbell-barbell-j-m-press-front.mp4",
        "og-male-Barbell-barbell-j-m-press-front.jpg",
      ],
      [
        "male-Barbell-barbell-j-m-press-side.mp4",
        "og-male-Barbell-barbell-j-m-press-side.jpg",
      ],
    ],
    "barbell-meadows-row": [
      [
        "male-barbell-meadows-row-side.mp4",
        "og-male-barbell-meadows-row-side.jpg",
      ],
      [
        "male-barbell-meadows-row-front.mp4",
        "og-male-barbell-meadows-row-front.jpg",
      ],
    ],
    "barbell-overhead-press": [
      [
        "male-Barbell-barbell-overhead-press-front.mp4",
        "og-male-Barbell-barbell-overhead-press-front.jpg",
      ],
      [
        "male-Barbell-barbell-overhead-press-side.mp4",
        "og-male-Barbell-barbell-overhead-press-side.jpg",
      ],
    ],
    "barbell-pause-box-squat": [
      [
        "male-barbell-pause-box-squat-front.mp4",
        "og-male-barbell-pause-box-squat-front.jpg",
      ],
      [
        "male-barbell-pause-box-squat-side.mp4",
        "og-male-barbell-pause-box-squat-side.jpg",
      ],
    ],
    "barbell-pronated-pendlay-row": [
      [
        "male-barbell-pronated-pendlay-row-front.mp4",
        "og-male-barbell-pronated-pendlay-row-front.jpg",
      ],
      [
        "male-barbell-pronated-pendlay-row-side.mp4",
        "og-male-barbell-pronated-pendlay-row-side.jpg",
      ],
    ],
    "barbell-rack-pull": [
      [
        "male-Barbell-barbell-rack-pull-front.mp4",
        "og-male-Barbell-barbell-rack-pull-front.jpg",
      ],
      [
        "male-Barbell-barbell-rack-pull-side.mp4",
        "og-male-Barbell-barbell-rack-pull-side.jpg",
      ],
    ],
    "barbell-reverse-curl": [
      [
        "male-Barbell-barbell-reverse-curl-front.mp4",
        "og-male-Barbell-barbell-reverse-curl-front.jpg",
      ],
      [
        "male-Barbell-barbell-reverse-curl-side.mp4",
        "og-male-Barbell-barbell-reverse-curl-side.jpg",
      ],
    ],
    "barbell-romanian-deadlift": [
      [
        "male-Barbell-barbell-romanian-deadlift-side_dnNh5UH.mp4",
        "og-male-Barbell-barbell-romanian-deadlift-side.jpg",
      ],
      [
        "male-Barbell-barbell-romanian-deadlift-front.mp4",
        "og-male-Barbell-barbell-romanian-deadlift-front.jpg",
      ],
    ],
    "barbell-shrug": [
      ["male-barbell-shrug-front.mp4", "og-male-barbell-shrug-front.jpg"],
      ["male-barbell-shrug-side.mp4", "og-male-barbell-shrug-side.jpg"],
    ],
    "barbell-skullcrusher": [
      [
        "male-Barbell-barbell-skullcrusher-front.mp4",
        "og-male-Barbell-barbell-skullcrusher-front.jpg",
      ],
      [
        "male-Barbell-barbell-skullcrusher-side.mp4",
        "og-male-Barbell-barbell-skullcrusher-side.jpg",
      ],
    ],
    "barbell-squat": [
      [
        "male-Barbell-barbell-squat-side.mp4",
        "og-male-Barbell-barbell-squat-side.jpg",
      ],
      [
        "male-Barbell-barbell-squat-front.mp4",
        "og-male-Barbell-barbell-squat-front.jpg",
      ],
    ],
    "barbell-stiff-leg-deadlifts": [
      [
        "male-barbell-stiff-leg-deadlift-front.mp4",
        "og-male-barbell-stiff-leg-deadlift-front.jpg",
      ],
      [
        "male-barbell-stiff-leg-deadlift-side.mp4",
        "og-male-barbell-stiff-leg-deadlift-side.jpg",
      ],
    ],
    "barbell-sumo-deadlift": [
      [
        "male-Barbell-barbell-sumo-deadlift-side_5lcmI1F.mp4",
        "og-male-Barbell-barbell-sumo-deadlift-side_DdiUMo4.jpg",
      ],
      [
        "male-Barbell-barbell-sumo-deadlift-front_hI2eO77.mp4",
        "og-male-Barbell-barbell-sumo-deadlift-front_S7bK3RJ.jpg",
      ],
    ],
    "barbell-supinated-row": [
      [
        "male-barbell-supinated-row-front.mp4",
        "og-male-barbell-supinated-row-front.jpg",
      ],
      [
        "male-barbell-supinated-row-side.mp4",
        "og-male-barbell-supinated-row-side.jpg",
      ],
    ],
    "barbell-upright-row": [
      [
        "male-Barbell-barbell-upright-row-side.mp4",
        "og-male-Barbell-barbell-upright-row-side.jpg",
      ],
      [
        "male-Barbell-barbell-upright-row-front.mp4",
        "og-male-Barbell-barbell-upright-row-front.jpg",
      ],
    ],
    "barbell-wrist-curl": [
      [
        "male-Barbell-barbell-wrist-curl-front.mp4",
        "og-male-Barbell-barbell-wrist-curl-front.jpg",
      ],
      [
        "male-Barbell-barbell-wrist-curl-side.mp4",
        "og-male-Barbell-barbell-wrist-curl-side.jpg",
      ],
    ],
    "barbell-wrist-extension": [
      [
        "male-Barbell-barbell-wrist-extension-front.mp4",
        "og-male-Barbell-barbell-wrist-extension-front.jpg",
      ],
      [
        "male-Barbell-barbell-wrist-extension-side.mp4",
        "og-male-Barbell-barbell-wrist-extension-side.jpg",
      ],
    ],
    "barbell-zercher-squat": [
      [
        "male-barbell-zercher-squat-front.mp4",
        "og-male-barbell-zercher-squat-front.jpg",
      ],
      [
        "male-barbell-zercher-squat-side.mp4",
        "og-male-barbell-zercher-squat-side.jpg",
      ],
    ],
    "bench-dips": [
      [
        "male-Bodyweight-bench-dips-front.mp4",
        "og-male-Bodyweight-bench-dips-front.jpg",
      ],
      [
        "male-Bodyweight-bench-dips-side.mp4",
        "og-male-Bodyweight-bench-dips-side.jpg",
      ],
    ],
    "bodyweight-situp": [
      ["male-Bodyweight-situp-side.mp4", "og-male-Bodyweight-situp-side.jpg"],
      ["male-Bodyweight-situp-front.mp4", "og-male-Bodyweight-situp-front.jpg"],
    ],
    "bodyweight-squat": [
      [
        "male-Bodyweight-bodyweight-squat-front.mp4",
        "og-male-Bodyweight-bodyweight-squat-front.jpg",
      ],
      [
        "male-Bodyweight-bodyweight-squat-side.mp4",
        "og-male-Bodyweight-bodyweight-squat-side.jpg",
      ],
    ],
    "box-jump": [
      [
        "male-Bodyweight-box-jump-side.mp4",
        "og-male-Bodyweight-box-jump-side.jpg",
      ],
      [
        "male-Bodyweight-box-jump-front.mp4",
        "og-male-Bodyweight-box-jump-front.jpg",
      ],
    ],
    "cable-bar-curl": [
      [
        "male-Cables-cable-bar-curl-front.mp4",
        "og-male-Cables-cable-bar-curl-front.jpg",
      ],
      [
        "male-Cables-cable-bar-curl-side.mp4",
        "og-male-Cables-cable-bar-curl-side.jpg",
      ],
    ],
    "cable-bar-pushdown": [
      [
        "male-Cables-cable-bar-pushdown-front.mp4",
        "og-male-Cables-cable-bar-pushdown-front.jpg",
      ],
      [
        "male-Cables-cable-bar-pushdown-side.mp4",
        "og-male-Cables-cable-bar-pushdown-side.jpg",
      ],
    ],
    "cable-bar-reverse-grip-pushdown": [
      [
        "male-Cables-cable-bar-reverse-grip-pushdown-front.mp4",
        "og-male-Cables-cable-bar-reverse-grip-pushdown-front.jpg",
      ],
      [
        "male-Cables-cable-bar-reverse-grip-pushdown-side.mp4",
        "og-male-Cables-cable-bar-reverse-grip-pushdown-side.jpg",
      ],
    ],
    "cable-bilateral-high-cable-curl": [
      [
        "male-Cables-cable-bilateral-high-cable-curl-side.mp4",
        "og-male-Cables-cable-bilateral-high-cable-curl-side.jpg",
      ],
      [
        "male-Cables-cable-bilateral-high-cable-curl-front.mp4",
        "og-male-Cables-cable-bilateral-high-cable-curl-front.jpg",
      ],
    ],
    "cable-chest-press": [
      ["male-cable-chestpress-front.mp4", "og-male-cable-chestpress-front.jpg"],
      ["male-cable-chestpress-side.mp4", "og-male-cable-chestpress-side.jpg"],
    ],
    "cable-external-rotation": [
      [
        "male-Cables-cable-external-rotation-side.mp4",
        "og-male-Cables-cable-external-rotation-side.jpg",
      ],
      [
        "male-Cables-cable-external-rotation-front.mp4",
        "og-male-Cables-cable-external-rotation-front.jpg",
      ],
    ],
    "cable-high-reverse-fly": [
      [
        "male-Cables-cable-high-reverse-fly-side.mp4",
        "og-male-Cables-cable-high-reverse-fly-side.jpg",
      ],
      [
        "male-Cables-cable-high-reverse-fly-front.mp4",
        "og-male-Cables-cable-high-reverse-fly-front.jpg",
      ],
    ],
    "cable-low-single-arm-lateral-raise": [
      [
        "male-Cables-cable-lateral-raise-front.mp4",
        "og-male-Cables-cable-lateral-raise-front.jpg",
      ],
      [
        "male-Cables-cable-lateral-raise-side.mp4",
        "og-male-Cables-cable-lateral-raise-side.jpg",
      ],
    ],
    "cable-pallof-press": [
      [
        "male-Cables-cable-pallof-press-front.mp4",
        "og-male-Cables-cable-pallof-press-front.jpg",
      ],
      [
        "male-Cables-cable-pallof-press-side.mp4",
        "og-male-Cables-cable-pallof-press-side.jpg",
      ],
    ],
    "cable-pec-fly": [
      ["male-cable-pec-fly-front.mp4", "og-male-cable-pec-fly-front.jpg"],
      ["male-cable-pec-fly-side.mp4", "og-male-cable-pec-fly-side.jpg"],
    ],
    "cable-pull-through": [
      [
        "male-Cables-cable-pull-through-side.mp4",
        "og-male-Cables-cable-pull-through-side.jpg",
      ],
      [
        "male-Cables-cable-pull-through-front.mp4",
        "og-male-Cables-cable-pull-through-front.jpg",
      ],
    ],
    "cable-rope-hammer-curl": [
      [
        "male-Cables-cable-rope-hammer-curl-front.mp4",
        "og-male-Cables-cable-rope-hammer-curl-front.jpg",
      ],
      [
        "male-Cables-cable-rope-hammer-curl-side.mp4",
        "og-male-Cables-cable-rope-hammer-curl-side.jpg",
      ],
    ],
    "cable-rope-kneeling-crunch": [
      [
        "male-Cables-cable-rope-kneeling-crunch-side.mp4",
        "og-male-Cables-cable-rope-kneeling-crunch-side.jpg",
      ],
      [
        "male-Cables-cable-rope-kneeling-crunch-front.mp4",
        "og-male-Cables-cable-rope-kneeling-crunch-front.jpg",
      ],
    ],
    "cable-rope-lat-prayer": [
      [
        "male-Cables-cable-rope-lat-prayer-side.mp4",
        "og-male-Cables-cable-rope-lat-prayer-side.jpg",
      ],
      [
        "male-Cables-cable-rope-lat-prayer-front.mp4",
        "og-male-Cables-cable-rope-lat-prayer-front.jpg",
      ],
    ],
    "cable-rope-overhead-tricep-extension": [
      [
        "male-Cables-cable-overhead-tricep-extension-front.mp4",
        "og-male-Cables-cable-overhead-tricep-extension-front.jpg",
      ],
      [
        "male-Cables-cable-overhead-tricep-extension-side.mp4",
        "og-male-Cables-cable-overhead-tricep-extension-side.jpg",
      ],
    ],
    "cable-rope-pullover": [
      [
        "male-Cables-cable-rope-pullover-front.mp4",
        "og-male-Cables-cable-rope-pullover-front.jpg",
      ],
      [
        "male-Cables-cable-rope-pullover-side.mp4",
        "og-male-Cables-cable-rope-pullover-side.jpg",
      ],
    ],
    "cable-rope-pushdown": [
      [
        "male-Cables-cable-push-down-side.mp4",
        "og-male-Cables-cable-push-down-side.jpg",
      ],
      [
        "male-Cables-cable-push-down-front.mp4",
        "og-male-Cables-cable-push-down-front.jpg",
      ],
    ],
    "cable-rope-upright-row": [
      [
        "male-Cables-cable-rope-upright-row-side.mp4",
        "og-male-Cables-cable-rope-upright-row-side.jpg",
      ],
      [
        "male-Cables-cable-rope-upright-row-front.mp4",
        "og-male-Cables-cable-rope-upright-row-front.jpg",
      ],
    ],
    "cable-seated-rope-face-pull": [
      [
        "male-Cables-cable-seated-rope-face-pull-front.mp4",
        "og-male-Cables-cable-seated-rope-face-pull-front.jpg",
      ],
      [
        "male-Cables-cable-seated-rope-face-pull-side.mp4",
        "og-male-Cables-cable-seated-rope-face-pull-side.jpg",
      ],
    ],
    "cable-single-arm-bayesian-curl": [
      [
        "male-Cables-cable-bayesian-curl-side.mp4",
        "og-male-Cables-cable-bayesian-curl-side.jpg",
      ],
      [
        "male-Cables-cable-bayesian-curl-front.mp4",
        "og-male-Cables-cable-bayesian-curl-front.jpg",
      ],
    ],
    "cable-single-arm-neutral-grip-row": [
      [
        "male-Cables-cable-single-arm-neutral-grip-row-side.mp4",
        "og-male-Cables-cable-single-arm-neutral-grip-row-side.jpg",
      ],
      [
        "male-Cables-cable-single-arm-neutral-grip-row-front.mp4",
        "og-male-Cables-cable-single-arm-neutral-grip-row-front.jpg",
      ],
    ],
    "cable-single-arm-pushdown": [
      [
        "male-Cables-cable-single-arm-pushdown-side.mp4",
        "og-male-Cables-cable-single-arm-pushdown-side.jpg",
      ],
      [
        "male-Cables-cable-single-arm-pushdown-front.mp4",
        "og-male-Cables-cable-single-arm-pushdown-front.jpg",
      ],
    ],
    "cable-standing-glute-kickback": [
      [
        "male-Cables-cable-standing-kickback-front.mp4",
        "og-male-Cables-cable-standing-kickback-front.jpg",
      ],
      [
        "male-Cables-cable-standing-kickback-side.mp4",
        "og-male-Cables-cable-standing-kickback-side.jpg",
      ],
    ],
    "cable-standing-hip-adduction": [
      [
        "male-Cables-cable-standing-hip-adduction-side.mp4",
        "og-male-Cables-cable-standing-hip-adduction-side.jpg",
      ],
      [
        "male-Cables-cable-standing-hip-adduction-front.mp4",
        "og-male-Cables-cable-standing-hip-adduction-front.jpg",
      ],
    ],
    "cable-standing-incline-chest-fly": [
      [
        "male-Cables-cable-standing-incline-chest-fly-front.mp4",
        "og-male-Cables-cable-standing-incline-chest-fly-front.jpg",
      ],
    ],
    "cable-tricep-kickback": [
      [
        "male-Cables-cable-tricep-kickback-front.mp4",
        "og-male-Cables-cable-tricep-kickback-front.jpg",
      ],
      [
        "male-Cables-cable-tricep-kickback-side.mp4",
        "og-male-Cables-cable-tricep-kickback-side.jpg",
      ],
    ],
    "cable-wood-chopper": [
      [
        "male-Cables-cable-wood-chopper-side.mp4",
        "og-male-Cables-cable-wood-chopper-side.jpg",
      ],
      [
        "male-Cables-cable-wood-chopper-front.mp4",
        "og-male-Cables-cable-wood-chopper-front.jpg",
      ],
    ],
    "calf-raises": [
      [
        "male-Bodyweight-calf-raises-front.mp4",
        "og-male-Bodyweight-calf-raises-front.jpg",
      ],
      [
        "male-Bodyweight-calf-raises-side.mp4",
        "og-male-Bodyweight-calf-raises-side.jpg",
      ],
    ],
    "cardio-assault-bike": [
      [
        "male-Cardio-cardio-assault-bike-front.mp4",
        "og-male-Cardio-cardio-assault-bike-front.jpg",
      ],
      [
        "male-Cardio-cardio-assault-bike-side.mp4",
        "og-male-Cardio-cardio-assault-bike-side.jpg",
      ],
    ],
    "cardio-row-erg-rower": [
      [
        "male-Cardio-cardio-row-erg-rower-front.mp4",
        "og-male-Cardio-cardio-row-erg-rower-front.jpg",
      ],
    ],
    "chin-ups": [
      [
        "male-bodyweight-chinup-front.mp4",
        "og-male-bodyweight-chinup-front.jpg",
      ],
      ["male-bodyweight-chinup-side.mp4", "og-male-bodyweight-chinup-side.jpg"],
    ],
    crunches: [
      [
        "male-bodyweight-crunch-front.mp4",
        "og-male-bodyweight-crunch-front.jpg",
      ],
      ["male-bodyweight-crunch-side.mp4", "og-male-bodyweight-crunch-side.jpg"],
    ],
    "decline-push-up": [
      [
        "male-Bodyweight-decline-push-up-front.mp4",
        "og-male-Bodyweight-decline-push-up-front.jpg",
      ],
      [
        "male-Bodyweight-decline-push-up-side.mp4",
        "og-male-Bodyweight-decline-push-up-side.jpg",
      ],
    ],
    "diamond-push-ups": [
      [
        "male-Bodyweight-diamond-push-ups-front.mp4",
        "og-male-Bodyweight-diamond-push-ups-front.jpg",
      ],
      [
        "male-Bodyweight-diamond-push-ups-side.mp4",
        "og-male-Bodyweight-diamond-push-ups-side.jpg",
      ],
    ],
    "dumbbell-arnold-press": [
      [
        "male-Dumbbells-dumbbell-arnold-press-front.mp4",
        "og-male-Dumbbells-dumbbell-arnold-press-front.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-arnold-press-side.mp4",
        "og-male-Dumbbells-dumbbell-arnold-press-side.jpg",
      ],
    ],
    "dumbbell-bench-press": [
      [
        "male-dumbbell-bench-press-front_y8zKZJl.mp4",
        "og-male-dumbbell-bench-press-front_y8zKZJl.jpg",
      ],
      [
        "male-dumbbell-bench-press-side_rqe1iTe.mp4",
        "og-male-dumbbell-bench-press-side_rqe1iTe.jpg",
      ],
    ],
    "dumbbell-bulgarian-split-squat": [
      [
        "male-Dumbbells-dumbbell-bulgarian-split-squat-front_P7GOi9A.mp4",
        "og-male-Dumbbells-dumbbell-bulgarian-split-squat-front.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-bulgarian-split-squat-side.mp4",
        "og-male-Dumbbells-dumbbell-bulgarian-split-squat-side.jpg",
      ],
    ],
    "dumbbell-calf-raise": [
      [
        "male-Dumbbells-dumbbell-calf-raise-front.mp4",
        "og-male-Dumbbells-dumbbell-calf-raise-front.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-calf-raise-side.mp4",
        "og-male-Dumbbells-dumbbell-calf-raise-side.jpg",
      ],
    ],
    "dumbbell-chest-fly": [
      [
        "male-dumbbell-chest-fly-front.mp4",
        "og-male-dumbbell-chest-fly-front.jpg",
      ],
      [
        "male-dumbbell-chest-fly-side.mp4",
        "og-male-dumbbell-chest-fly-side.jpg",
      ],
    ],
    "dumbbell-concentration-curl": [
      [
        "male-dumbbell-concentration-curl-front.mp4",
        "og-male-dumbbell-concentration-curl-front.jpg",
      ],
      [
        "male-dumbbell-concentration-curl-side.mp4",
        "og-male-dumbbell-concentration-curl-side.jpg",
      ],
    ],
    "dumbbell-curl": [
      [
        "male-Dumbbells-dumbbell-curl-front.mp4",
        "og-male-Dumbbells-dumbbell-curl-front.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-curl-side.mp4",
        "og-male-Dumbbells-dumbbell-curl-side.jpg",
      ],
    ],
    "dumbbell-decline-bench-press": [
      [
        "male-dumbbell-decline-bench-press-front.mp4",
        "og-male-dumbbell-decline-bench-press-front.jpg",
      ],
      [
        "male-dumbbell-decline-bench-press-side.mp4",
        "og-male-dumbbell-decline-bench-press-side.jpg",
      ],
    ],
    "dumbbell-external-rotation": [
      [
        "male-Dumbbells-dumbbell-external-rotation-side.mp4",
        "og-male-Dumbbells-dumbbell-external-rotation-side.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-external-rotation-front.mp4",
        "og-male-Dumbbells-dumbbell-external-rotation-front.jpg",
      ],
    ],
    "dumbbell-farmer-walk": [
      [
        "male-Dumbbells-dumbbell-farmer-walk-side.mp4",
        "og-male-Dumbbells-dumbbell-farmer-walk-side.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-farmer-walk-front.mp4",
        "og-male-Dumbbells-dumbbell-farmer-walk-front.jpg",
      ],
    ],
    "dumbbell-forward-lunge": [
      [
        "male-Dumbbells-dumbbell-forward-lunge-side.mp4",
        "og-male-Dumbbells-dumbbell-forward-lunge-side.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-forward-lunge-front.mp4",
        "og-male-Dumbbells-dumbbell-forward-lunge-front.jpg",
      ],
    ],
    "dumbbell-front-raise": [
      [
        "male-Dumbbells-dumbbell-front-raise-side.mp4",
        "og-male-Dumbbells-dumbbell-front-raise-side.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-front-raise-front.mp4",
        "og-male-Dumbbells-dumbbell-front-raise-front.jpg",
      ],
    ],
    "dumbbell-goblet-squat": [
      [
        "male-dumbbell-goblet-squat-front.mp4",
        "og-male-dumbbell-goblet-squat-front.jpg",
      ],
      [
        "male-dumbbell-goblet-squat-side.mp4",
        "og-male-dumbbell-goblet-squat-side.jpg",
      ],
    ],
    "dumbbell-hammer-curl": [
      [
        "male-Dumbbells-dumbbell-hammer-curl-front.mp4",
        "og-male-Dumbbells-dumbbell-hammer-curl-front.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-hammer-curl-side.mp4",
        "og-male-Dumbbells-dumbbell-hammer-curl-side.jpg",
      ],
    ],
    "dumbbell-incline-bench-press": [
      [
        "male-Dumbbells-dumbbell-incline-bench-press-front.mp4",
        "og-male-Dumbbells-dumbbell-incline-bench-press-front.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-incline-bench-press-side.mp4",
        "og-male-Dumbbells-dumbbell-incline-bench-press-side.jpg",
      ],
    ],
    "dumbbell-incline-chest-fly": [
      [
        "male-dumbbell-incline-chest-fly-front.mp4",
        "og-male-dumbbell-incline-chest-fly-front.jpg",
      ],
      [
        "male-dumbbell-incline-chest-fly-side.mp4",
        "og-male-dumbbell-incline-chest-fly-side.jpg",
      ],
    ],
    "dumbbell-incline-curl": [
      [
        "male-Dumbbells-dumbbell-incline-curl-front.mp4",
        "og-male-Dumbbells-dumbbell-incline-curl-front.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-incline-curl-side.mp4",
        "og-male-Dumbbells-dumbbell-incline-curl-side.jpg",
      ],
    ],
    "dumbbell-incline-hammer-curl": [
      [
        "male-Dumbbells-dumbbell-incline-hammer-curl-front.mp4",
        "og-male-Dumbbells-dumbbell-incline-hammer-curl-front.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-incline-hammer-curl-side.mp4",
        "og-male-Dumbbells-dumbbell-incline-hammer-curl-side.jpg",
      ],
    ],
    "dumbbell-lateral-raise": [
      [
        "male-Dumbbells-dumbbell-lateral-raise-front.mp4",
        "og-male-Dumbbells-dumbbell-lateral-raise-front.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-lateral-raise-side.mp4",
        "og-male-Dumbbells-dumbbell-lateral-raise-side.jpg",
      ],
    ],
    "dumbbell-laying-incline-row": [
      [
        "male-Dumbbells-dumbbell-laying-incline-row-front.mp4",
        "og-male-Dumbbells-dumbbell-laying-incline-row-front.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-laying-incline-row-side.mp4",
        "og-male-Dumbbells-dumbbell-laying-incline-row-side.jpg",
      ],
    ],
    "dumbbell-overhead-tricep-extension": [
      [
        "male-Dumbbells-dumbbell-overhead-tricep-extension-side.mp4",
        "og-male-Dumbbells-dumbbell-overhead-tricep-extension-side.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-overhead-tricep-extension-front.mp4",
        "og-male-Dumbbells-dumbbell-overhead-tricep-extension-front.jpg",
      ],
    ],
    "dumbbell-preacher-curl": [
      [
        "male-Dumbbells-dumbbell-preacher-curl-side.mp4",
        "og-male-Dumbbells-dumbbell-preacher-curl-side.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-preacher-curl-front.mp4",
        "og-male-Dumbbells-dumbbell-preacher-curl-front.jpg",
      ],
    ],
    "dumbbell-pullover": [
      [
        "male-Dumbbells-dumbbell-pullover-front.mp4",
        "og-male-Dumbbells-dumbbell-pullover-front.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-pullover-side.mp4",
        "og-male-Dumbbells-dumbbell-pullover-side.jpg",
      ],
    ],
    "dumbbell-rear-delt-fly": [
      [
        "male-Dumbbells-dumbbell-rear-delt-fly-side.mp4",
        "og-male-Dumbbells-dumbbell-rear-delt-fly-side.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-rear-delt-fly-front.mp4",
        "og-male-Dumbbells-dumbbell-rear-delt-fly-front.jpg",
      ],
    ],
    "dumbbell-reverse-lunge": [
      [
        "male-Dumbbells-dumbbell-reverse-lunge-side.mp4",
        "og-male-Dumbbells-dumbbell-reverse-lunge-side.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-reverse-lunge-front.mp4",
        "og-male-Dumbbells-dumbbell-reverse-lunge-front.jpg",
      ],
    ],
    "dumbbell-romanian-deadlift": [
      [
        "male-Dumbbells-dumbbell-romanian-deadlift-front.mp4",
        "og-male-Dumbbells-dumbbell-romanian-deadlift-front.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-romanian-deadlift-side.mp4",
        "og-male-Dumbbells-dumbbell-romanian-deadlift-side.jpg",
      ],
    ],
    "dumbbell-seated-calf-raise": [
      [
        "male-Dumbbells-dumbbell-seated-calf-raise-side.mp4",
        "og-male-Dumbbells-dumbbell-seated-calf-raise-side.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-seated-calf-raise-front.mp4",
        "og-male-Dumbbells-dumbbell-seated-calf-raise-front.jpg",
      ],
    ],
    "dumbbell-seated-overhead-press": [
      [
        "male-dumbbell-seated-overhead-press-front.mp4",
        "og-male-dumbbell-seated-overhead-press-front.jpg",
      ],
      [
        "male-dumbbell-seated-overhead-press-side.mp4",
        "og-male-dumbbell-seated-overhead-press-side.jpg",
      ],
    ],
    "dumbbell-shrug": [
      [
        "male-Dumbbells-dumbbell-shrug-front.mp4",
        "og-male-Dumbbells-dumbbell-shrug-front.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-shrug-side.mp4",
        "og-male-Dumbbells-dumbbell-shrug-side.jpg",
      ],
    ],
    "dumbbell-side-bend": [
      [
        "male-dumbbell-side-bend-front.mp4",
        "og-male-dumbbell-side-bend-front.jpg",
      ],
      [
        "male-dumbbell-side-bend-side.mp4",
        "og-male-dumbbell-side-bend-side.jpg",
      ],
    ],
    "dumbbell-single-arm-row": [
      [
        "male-Dumbbells-dumbbell-single-arm-row-front.mp4",
        "og-male-Dumbbells-dumbbell-single-arm-row-front.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-single-arm-row-side.mp4",
        "og-male-Dumbbells-dumbbell-single-arm-row-side.jpg",
      ],
    ],
    "dumbbell-single-leg-stiff-leg-deadlift": [
      [
        "male-Dumbbells-dumbbell-single-leg-stiff-leg-deadlift-side.mp4",
        "og-male-Dumbbells-dumbbell-single-leg-stiff-leg-deadlift-side.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-single-leg-stiff-leg-deadlift-front.mp4",
        "og-male-Dumbbells-dumbbell-single-leg-stiff-leg-deadlift-front.jpg",
      ],
    ],
    "dumbbell-skullcrusher": [
      [
        "male-Dumbbells-dumbbell-skullcrusher-side.mp4",
        "og-male-Dumbbells-dumbbell-skullcrusher-side.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-skullcrusher-front.mp4",
        "og-male-Dumbbells-dumbbell-skullcrusher-front.jpg",
      ],
    ],
    "dumbbell-spider-curl": [
      [
        "male-dumbbell-spider-curl-front.mp4",
        "og-male-dumbbell-spider-curl-front.jpg",
      ],
      [
        "male-dumbbell-spider-curl-side.mp4",
        "og-male-dumbbell-spider-curl-side.jpg",
      ],
    ],
    "dumbbell-squeeze-press": [
      [
        "male-dumbbell-squeeze-press-front.mp4",
        "og-male-dumbbell-squeeze-press-front.jpg",
      ],
      [
        "male-dumbbell-squeeze-press-side.mp4",
        "og-male-dumbbell-squeeze-press-side.jpg",
      ],
    ],
    "dumbbell-step-up": [
      [
        "male-Dumbbells-dumbbell-step-up-side.mp4",
        "og-male-Dumbbells-dumbbell-step-up-side.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-step-up-front.mp4",
        "og-male-Dumbbells-dumbbell-step-up-front.jpg",
      ],
    ],
    "dumbbell-tate-press": [
      [
        "male-dumbbell-tate-press-front.mp4",
        "og-male-dumbbell-tate-press-front.jpg",
      ],
      [
        "male-dumbbell-tate-press-side.mp4",
        "og-male-dumbbell-tate-press-side.jpg",
      ],
    ],
    "dumbbell-tricep-kickback": [
      [
        "male-dumbbell-tricep-kickback-front.mp4",
        "og-male-dumbbell-tricep-kickback-front.jpg",
      ],
      [
        "male-dumbbell-tricep-kickback-side.mp4",
        "og-male-dumbbell-tricep-kickback-side.jpg",
      ],
    ],
    "dumbbell-wrist-curl": [
      [
        "male-Dumbbells-dumbbell-wrist-curl-side.mp4",
        "og-male-Dumbbells-dumbbell-wrist-curl-side.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-wrist-curl-front.mp4",
        "og-male-Dumbbells-dumbbell-wrist-curl-front.jpg",
      ],
    ],
    "dumbbell-zottman-curl": [
      [
        "male-Dumbbells-dumbbell-zottman-curl-side.mp4",
        "og-male-Dumbbells-dumbbell-zottman-curl-side.jpg",
      ],
      [
        "male-Dumbbells-dumbbell-zottman-curl-front.mp4",
        "og-male-Dumbbells-dumbbell-zottman-curl-front.jpg",
      ],
    ],
    elliptical: [
      ["male-Cardio-elliptical-side.mp4", "og-male-Cardio-elliptical-side.jpg"],
      [
        "male-Cardio-elliptical-front.mp4",
        "og-male-Cardio-elliptical-front.jpg",
      ],
    ],
    "ez-bar-curl": [
      [
        "male-Barbell-ez-bar-curl-side.mp4",
        "og-male-Barbell-ez-bar-curl-side.jpg",
      ],
      [
        "male-Barbell-ez-bar-curl-front.mp4",
        "og-male-Barbell-ez-bar-curl-front.jpg",
      ],
    ],
    "ez-bar-preacher-curl": [
      [
        "male-Barbell-ez-bar-preacher-curl-side.mp4",
        "og-male-Barbell-ez-bar-preacher-curl-side.jpg",
      ],
      [
        "male-Barbell-ez-bar-preacher-curl-front.mp4",
        "og-male-Barbell-ez-bar-preacher-curl-front.jpg",
      ],
    ],
    "glute-bridge": [
      [
        "male-Bodyweight-glute-bridge-side.mp4",
        "og-male-Bodyweight-glute-bridge-side.jpg",
      ],
      [
        "male-Bodyweight-glute-bridge-front.mp4",
        "og-male-Bodyweight-glute-bridge-front.jpg",
      ],
    ],
    "glute-ham-raise": [
      [
        "male-machine-glute-ham-raise-front.mp4",
        "og-male-machine-glute-ham-raise-front.jpg",
      ],
      [
        "male-machine-glute-ham-raise-side.mp4",
        "og-male-machine-glute-ham-raise-side.jpg",
      ],
    ],
    "good-mornings": [
      [
        "male-Bodyweight-good-mornings-side.mp4",
        "og-male-Bodyweight-good-mornings-side.jpg",
      ],
      [
        "male-Bodyweight-good-mornings-front.mp4",
        "og-male-Bodyweight-good-mornings-front.jpg",
      ],
    ],
    "hanging-knee-raises": [
      [
        "male-bodyweight-hanging-knee-raises-front.mp4",
        "og-male-bodyweight-hanging-knee-raises-front.jpg",
      ],
      [
        "male-bodyweight-hanging-knee-raises-side.mp4",
        "og-male-bodyweight-hanging-knee-raises-side.jpg",
      ],
    ],
    "incline-push-up": [
      [
        "male-Bodyweight-incline-push-up-front.mp4",
        "og-male-Bodyweight-incline-push-up-front.jpg",
      ],
      [
        "male-Bodyweight-incline-push-up-side.mp4",
        "og-male-Bodyweight-incline-push-up-side.jpg",
      ],
    ],
    "inverted-row": [
      [
        "male-bodyweight-reverse-row-front.mp4",
        "og-male-bodyweight-reverse-row-front.jpg",
      ],
      [
        "male-bodyweight-reverse-row-side.mp4",
        "og-male-bodyweight-reverse-row-side.jpg",
      ],
    ],
    "jump-rope": [
      ["male-Cardio-jump-rope-front.mp4", "og-male-Cardio-jump-rope-front.jpg"],
      ["male-Cardio-jump-rope-side.mp4", "og-male-Cardio-jump-rope-side.jpg"],
    ],
    "kettlebell-clean-and-press": [
      [
        "male-Kettlebells-kettlebell-clean-and-press-side.mp4",
        "og-male-Kettlebells-kettlebell-clean-and-press-side.jpg",
      ],
      [
        "male-Kettlebells-kettlebell-clean-and-press-front.mp4",
        "og-male-Kettlebells-kettlebell-clean-and-press-front.jpg",
      ],
    ],
    "kettlebell-goblet-squat": [
      [
        "male-Kettlebells-kettlebell-goblet-squat-front.mp4",
        "og-male-Kettlebells-kettlebell-goblet-squat-front.jpg",
      ],
      [
        "male-Kettlebells-kettlebell-goblet-squat-side.mp4",
        "og-male-Kettlebells-kettlebell-goblet-squat-side.jpg",
      ],
    ],
    "kettlebell-swing": [
      [
        "male-Kettlebells-kettlebell-swing-front.mp4",
        "og-male-Kettlebells-kettlebell-swing-front.jpg",
      ],
      [
        "male-Kettlebells-kettlebell-swing-side.mp4",
        "og-male-Kettlebells-kettlebell-swing-side.jpg",
      ],
    ],
    "laying-leg-raises": [
      [
        "male-Bodyweight-laying-leg-raises-front.mp4",
        "og-male-Bodyweight-laying-leg-raises-front.jpg",
      ],
      [
        "male-Bodyweight-laying-leg-raises-side.mp4",
        "og-male-Bodyweight-laying-leg-raises-side.jpg",
      ],
    ],
    "lunge-walking": [
      [
        "male-Recovery-lunge-walking-front.mp4",
        "og-male-Recovery-lunge-walking-front.jpg",
      ],
      [
        "male-Recovery-lunge-walking-side.mp4",
        "og-male-Recovery-lunge-walking-side.jpg",
      ],
    ],
    "machine-assisted-chin-up": [
      [
        "male-Machine-machine-assisted-chin-up-front.mp4",
        "og-male-Machine-machine-assisted-chin-up-front.jpg",
      ],
      [
        "male-Machine-machine-assisted-chin-up-side.mp4",
        "og-male-Machine-machine-assisted-chin-up-side.jpg",
      ],
    ],
    "machine-assisted-parallel-bar-dips": [
      [
        "male-Machine-machine-assisted-parralel-bar-dips-front.mp4",
        "og-male-Machine-machine-assisted-parralel-bar-dips-front.jpg",
      ],
      [
        "male-Machine-machine-assisted-parralel-bar-dips-side.mp4",
        "og-male-Machine-machine-assisted-parralel-bar-dips-side.jpg",
      ],
    ],
    "machine-assisted-pull-up": [
      [
        "male-Machine-machine-assisted-pull-up-side.mp4",
        "og-male-Machine-machine-assisted-pull-up-side.jpg",
      ],
      [
        "male-Machine-machine-assisted-pull-up-front.mp4",
        "og-male-Machine-machine-assisted-pull-up-front.jpg",
      ],
    ],
    "machine-back-extension": [
      [
        "male-Machine-machine-back-extension-side.mp4",
        "og-male-Machine-machine-back-extension-side.jpg",
      ],
      [
        "male-Machine-machine-back-extension-front.mp4",
        "og-male-Machine-machine-back-extension-front.jpg",
      ],
    ],
    "machine-belt-squat": [
      [
        "male-Machine-machine-belt-squat-front.mp4",
        "og-male-Machine-machine-belt-squat-front.jpg",
      ],
      [
        "male-Machine-machine-belt-squat-side.mp4",
        "og-male-Machine-machine-belt-squat-side.jpg",
      ],
    ],
    "machine-bicep-curl": [
      [
        "male-Machine-machine-bicep-curl-front.mp4",
        "og-male-Machine-machine-bicep-curl-front.jpg",
      ],
      [
        "male-Machine-machine-bicep-curl-side.mp4",
        "og-male-Machine-machine-bicep-curl-side.jpg",
      ],
    ],
    "machine-cable-v-bar-push-downs": [
      ["male-cable-push-downs-front.mp4", "og-male-cable-push-downs-front.jpg"],
      ["male-cable-push-downs-side.mp4", "og-male-cable-push-downs-side.jpg"],
    ],
    "machine-chest-press": [
      [
        "male-Machine-machine-chest-press-side.mp4",
        "og-male-Machine-machine-chest-press-side.jpg",
      ],
      [
        "male-Machine-machine-chest-press-front.mp4",
        "og-male-Machine-machine-chest-press-front.jpg",
      ],
    ],
    "machine-chest-supported-t-bar-row": [
      [
        "male-Machine-machine-chest-supported-t-bar-row-side.mp4",
        "og-male-Machine-machine-chest-supported-t-bar-row-side.jpg",
      ],
      [
        "male-Machine-machine-chest-supported-t-bar-row-front.mp4",
        "og-male-Machine-machine-chest-supported-t-bar-row-front.jpg",
      ],
    ],
    "machine-crunch": [
      [
        "male-Machine-machine-crunch-front.mp4",
        "og-male-Machine-machine-crunch-front.jpg",
      ],
      [
        "male-Machine-machine-crunch-side.mp4",
        "og-male-Machine-machine-crunch-side.jpg",
      ],
    ],
    "machine-dips": [
      [
        "male-Machine-machine-dips-front.mp4",
        "og-male-Machine-machine-dips-front.jpg",
      ],
      [
        "male-Machine-machine-dips-side.mp4",
        "og-male-Machine-machine-dips-side.jpg",
      ],
    ],
    "machine-donkey-calf-raise": [
      [
        "male-Machine-machine-donkey-calf-raise-front.mp4",
        "og-male-Machine-machine-donkey-calf-raise-front.jpg",
      ],
      [
        "male-Machine-machine-donkey-calf-raise-side.mp4",
        "og-male-Machine-machine-donkey-calf-raise-side.jpg",
      ],
    ],
    "machine-glute-kickback": [
      [
        "male-Machine-machine-glute-kickback-front.mp4",
        "og-male-Machine-machine-glute-kickback-front.jpg",
      ],
      [
        "male-Machine-machine-glute-kickback-side.mp4",
        "og-male-Machine-machine-glute-kickback-side.jpg",
      ],
    ],
    "machine-hack-squat": [
      [
        "male-Machine-machine-hack-squat-side.mp4",
        "og-male-Machine-machine-hack-squat-side.jpg",
      ],
      [
        "male-Machine-machine-hack-squat-front.mp4",
        "og-male-Machine-machine-hack-squat-front.jpg",
      ],
    ],
    "machine-hamstring-curl": [
      [
        "male-machine-hamstring-curl-front.mp4",
        "og-male-machine-hamstring-curl-front.jpg",
      ],
      [
        "male-machine-hamstring-curl-side.mp4",
        "og-male-machine-hamstring-curl-side.jpg",
      ],
    ],
    "machine-hip-abduction": [
      [
        "male-Machine-machine-hip-abduction-front.mp4",
        "og-male-Machine-machine-hip-abduction-front.jpg",
      ],
      [
        "male-Machine-machine-hip-abduction-side.mp4",
        "og-male-Machine-machine-hip-abduction-side.jpg",
      ],
    ],
    "machine-hip-adduction": [
      [
        "male-Machine-machine-hip-adduction-front.mp4",
        "og-male-Machine-machine-hip-adduction-front.jpg",
      ],
      [
        "male-Machine-machine-hip-adduction-side.mp4",
        "og-male-Machine-machine-hip-adduction-side.jpg",
      ],
    ],
    "machine-hip-thrust": [
      [
        "male-Machine-machine-hip-thrust-side.mp4",
        "og-male-Machine-machine-hip-thrust-side.jpg",
      ],
      [
        "male-Machine-machine-hip-thrust-front.mp4",
        "og-male-Machine-machine-hip-thrust-front.jpg",
      ],
    ],
    "machine-horizontal-leg-press": [
      [
        "male-Machine-machine-horizontal-leg-press-side.mp4",
        "og-male-Machine-machine-horizontal-leg-press-side.jpg",
      ],
      [
        "male-Machine-machine-horizontal-leg-press-front.mp4",
        "og-male-Machine-machine-horizontal-leg-press-front.jpg",
      ],
    ],
    "machine-horizontal-leg-press-calf-raise": [
      [
        "male-Machine-machine-horizontal-leg-press-calf-raise-side.mp4",
        "og-male-Machine-machine-horizontal-leg-press-calf-raise-side.jpg",
      ],
      [
        "male-Machine-machine-horizontal-leg-press-calf-raise-front.mp4",
        "og-male-Machine-machine-horizontal-leg-press-calf-raise-front.jpg",
      ],
    ],
    "machine-leg-extension": [
      [
        "male-machine-leg-extension-front.mp4",
        "og-male-machine-leg-extension-front.jpg",
      ],
      [
        "male-machine-leg-extension-side.mp4",
        "og-male-machine-leg-extension-side.jpg",
      ],
    ],
    "machine-leg-press": [
      [
        "male-Machine-machine-leg-press-side.mp4",
        "og-male-Machine-machine-leg-press-side.jpg",
      ],
      [
        "male-Machine-machine-leg-press-front.mp4",
        "og-male-Machine-machine-leg-press-front.jpg",
      ],
    ],
    "machine-neutral-row": [
      [
        "male-Machine-machine-neutral-row-front.mp4",
        "og-male-Machine-machine-neutral-row-front.jpg",
      ],
      [
        "male-Machine-machine-neutral-row-side.mp4",
        "og-male-Machine-machine-neutral-row-side.jpg",
      ],
    ],
    "machine-overhand-overhead-press": [
      [
        "male-Machine-machine-overhand-overhead-press-front.mp4",
        "og-male-Machine-machine-overhand-overhead-press-front.jpg",
      ],
      [
        "male-Machine-machine-overhand-overhead-press-side.mp4",
        "og-male-Machine-machine-overhand-overhead-press-side.jpg",
      ],
    ],
    "machine-overhead-tricep-extension": [
      [
        "male-Machine-machine-overhead-tricep-extension-side.mp4",
        "og-male-Machine-machine-overhead-tricep-extension-side.jpg",
      ],
      [
        "male-Machine-machine-overhead-tricep-extension-front.mp4",
        "og-male-Machine-machine-overhead-tricep-extension-front.jpg",
      ],
    ],
    "machine-pec-fly": [
      [
        "male-Machine-machine-pec-fly-side.mp4",
        "og-male-Machine-machine-pec-fly-side.jpg",
      ],
      [
        "male-Machine-machine-pec-fly-front.mp4",
        "og-male-Machine-machine-pec-fly-front.jpg",
      ],
    ],
    "machine-pendulum-squat": [
      [
        "male-Machine-machine-pendulum-squat-front.mp4",
        "og-male-Machine-machine-pendulum-squat-front.jpg",
      ],
      [
        "male-Machine-machine-pendulum-squat-side.mp4",
        "og-male-Machine-machine-pendulum-squat-side.jpg",
      ],
    ],
    "machine-plate-loaded-incline-chest-press": [
      [
        "male-Machine-machine-plate-loaded-incline-chest-press-front.mp4",
        "og-male-Machine-machine-plate-loaded-incline-chest-press-front.jpg",
      ],
      [
        "male-Machine-machine-plate-loaded-incline-chest-press-side.mp4",
        "og-male-Machine-machine-plate-loaded-incline-chest-press-side.jpg",
      ],
    ],
    "machine-plate-loaded-pulldown": [
      [
        "male-Machine-machine-plate-loaded-pulldown-front.mp4",
        "og-male-Machine-machine-plate-loaded-pulldown-front.jpg",
      ],
      [
        "male-Machine-machine-plate-loaded-pulldown-side.mp4",
        "og-male-Machine-machine-plate-loaded-pulldown-side.jpg",
      ],
    ],
    "machine-pulldown": [
      ["male-machine-pulldown-front.mp4", "og-male-machine-pulldown-front.jpg"],
      ["male-machine-pulldown-side.mp4", "og-male-machine-pulldown-side.jpg"],
    ],
    "machine-reverse-fly": [
      [
        "male-Machine-machine-reverse-fly-front.mp4",
        "og-male-Machine-machine-reverse-fly-front.jpg",
      ],
      [
        "male-Machine-machine-reverse-fly-side.mp4",
        "og-male-Machine-machine-reverse-fly-side.jpg",
      ],
    ],
    "machine-reverse-hyperextension": [
      [
        "male-Machine-machine-reverse-hyperextension-side.mp4",
        "og-male-Machine-machine-reverse-hyperextension-side.jpg",
      ],
      [
        "male-Machine-machine-reverse-hyperextension-front.mp4",
        "og-male-Machine-machine-reverse-hyperextension-front.jpg",
      ],
    ],
    "machine-seated-cable-row": [
      [
        "male-machine-seated-cable-row-front.mp4",
        "og-male-machine-seated-cable-row-front.jpg",
      ],
      [
        "male-machine-seated-cable-row-side.mp4",
        "og-male-machine-seated-cable-row-side.jpg",
      ],
    ],
    "machine-seated-calf-raises": [
      [
        "male-machine-seated-calf-raise-front.mp4",
        "og-male-machine-seated-calf-raise-front.jpg",
      ],
      [
        "male-machine-seated-calf-raise-side.mp4",
        "og-male-machine-seated-calf-raise-side.jpg",
      ],
    ],
    "machine-seated-leg-curl": [
      [
        "male-Machine-machine-seated-leg-curl-front.mp4",
        "og-male-Machine-machine-seated-leg-curl-front.jpg",
      ],
      [
        "male-Machine-machine-seated-leg-curl-side.mp4",
        "og-male-Machine-machine-seated-leg-curl-side.jpg",
      ],
    ],
    "machine-seated-plate-loaded-preacher-curl": [
      [
        "male-Machine-machine-seated-plate-loaded-preacher-curl-side.mp4",
        "og-male-Machine-machine-seated-plate-loaded-preacher-curl-side.jpg",
      ],
      [
        "male-Machine-machine-seated-plate-loaded-preacher-curl-front.mp4",
        "og-male-Machine-machine-seated-plate-loaded-preacher-curl-front.jpg",
      ],
    ],
    "machine-seated-shrug": [
      [
        "male-Machine-machine-seated-shrug-side.mp4",
        "og-male-Machine-machine-seated-shrug-side.jpg",
      ],
      [
        "male-Machine-machine-seated-shrug-front.mp4",
        "og-male-Machine-machine-seated-shrug-front.jpg",
      ],
    ],
    "machine-single-leg-leg-press": [
      [
        "male-Machine-machine-single-leg-leg-press-front.mp4",
        "og-male-Machine-machine-single-leg-leg-press-front.jpg",
      ],
      [
        "male-Machine-machine-single-leg-leg-press-side.mp4",
        "og-male-Machine-machine-single-leg-leg-press-side.jpg",
      ],
    ],
    "machine-sissy-squat": [
      [
        "male-Machine-sissy-squat-side.mp4",
        "og-male-Machine-sissy-squat-side.jpg",
      ],
      [
        "male-Machine-sissy-squat-front.mp4",
        "og-male-Machine-sissy-squat-front.jpg",
      ],
    ],
    "machine-standing-calf-raises": [
      [
        "male-machine-standing-calf-raises-front.mp4",
        "og-male-machine-standing-calf-raises-front.jpg",
      ],
      [
        "male-machine-standing-calf-raises-side.mp4",
        "og-male-machine-standing-calf-raises-side.jpg",
      ],
    ],
    "machine-standing-hamstring-curl": [
      [
        "male-Machine-machine-standing-hamstring-curl-front.mp4",
        "og-male-Machine-machine-standing-hamstring-curl-front.jpg",
      ],
      [
        "male-Machine-machine-standing-hamstring-curl-side.mp4",
        "og-male-Machine-machine-standing-hamstring-curl-side.jpg",
      ],
    ],
    "machine-standing-lateral-raise": [
      [
        "male-Machine-machine-standing-lateral-raise-side.mp4",
        "og-male-Machine-machine-standing-lateral-raise-side.jpg",
      ],
      [
        "male-Machine-machine-standing-lateral-raise-front.mp4",
        "og-male-Machine-machine-standing-lateral-raise-front.jpg",
      ],
    ],
    "mountain-climber": [
      [
        "male-bodyweight-mountain-climber-front.mp4",
        "og-male-bodyweight-mountain-climber-front.jpg",
      ],
      [
        "male-bodyweight-mountain-climber-side.mp4",
        "og-male-bodyweight-mountain-climber-side.jpg",
      ],
    ],
    "narrow-pulldown": [
      [
        "male-Machine-narrow-pulldown-front.mp4",
        "og-male-Machine-narrow-pulldown-front.jpg",
      ],
      [
        "male-Machine-narrow-pulldown-side.mp4",
        "og-male-Machine-narrow-pulldown-side.jpg",
      ],
    ],
    "nordic-hamstring-curl": [
      [
        "male-Bodyweight-nordic-hamstring-curl-front.mp4",
        "og-male-Bodyweight-nordic-hamstring-curl-front.jpg",
      ],
      [
        "male-Bodyweight-nordic-hamstring-curl-side.mp4",
        "og-male-Bodyweight-nordic-hamstring-curl-side.jpg",
      ],
    ],
    "parralel-bar-dips": [
      [
        "male-Bodyweight-parralel-bar-dips-front.mp4",
        "og-male-Bodyweight-parralel-bar-dips-front.jpg",
      ],
      [
        "male-Bodyweight-parralel-bar-dips-side.mp4",
        "og-male-Bodyweight-parralel-bar-dips-side.jpg",
      ],
    ],
    "pull-ups": [
      [
        "male-bodyweight-pullup-front.mp4",
        "og-male-bodyweight-pullup-front.jpg",
      ],
      ["male-bodyweight-pullup-side.mp4", "og-male-bodyweight-pullup-side.jpg"],
    ],
    "push-up": [
      [
        "male-Bodyweight-push-up-front.mp4",
        "og-male-Bodyweight-push-up-front.jpg",
      ],
      [
        "male-Bodyweight-push-up-side.mp4",
        "og-male-Bodyweight-push-up-side.jpg",
      ],
    ],
    "reverse-crunch": [
      [
        "male-Bodyweight-reverse-crunch-front.mp4",
        "og-male-Bodyweight-reverse-crunch-front.jpg",
      ],
      [
        "male-Bodyweight-reverse-crunch-side.mp4",
        "og-male-Bodyweight-reverse-crunch-side.jpg",
      ],
    ],
    "smith-machine-bench-press": [
      [
        "male-Smithmachine-bench-press-side.mp4",
        "og-male-Smithmachine-bench-press-side.jpg",
      ],
      [
        "male-Smithmachine-bench-press-front.mp4",
        "og-male-Smithmachine-bench-press-front.jpg",
      ],
    ],
    "smith-machine-calf-raise": [
      [
        "male-Smithmachine-calf-raise-front.mp4",
        "og-male-Smithmachine-calf-raise-front.jpg",
      ],
      [
        "male-Smithmachine-calf-raise-side.mp4",
        "og-male-Smithmachine-calf-raise-side.jpg",
      ],
    ],
    "smith-machine-hip-thrust": [
      [
        "male-Smithmachine-hip-thrust-side.mp4",
        "og-male-Smithmachine-hip-thrust-side.jpg",
      ],
      [
        "male-Smithmachine-hip-thrust-front.mp4",
        "og-male-Smithmachine-hip-thrust-front.jpg",
      ],
    ],
    "smith-machine-incline-bench-press": [
      [
        "male-Smithmachine-incline-bench-press-side.mp4",
        "og-male-Smithmachine-incline-bench-press-side.jpg",
      ],
      [
        "male-Smithmachine-incline-bench-press-front.mp4",
        "og-male-Smithmachine-incline-bench-press-front.jpg",
      ],
    ],
    "smith-machine-overhand-row": [
      [
        "male-Smithmachine-overhand-row-front.mp4",
        "og-male-Smithmachine-overhand-row-front.jpg",
      ],
    ],
    "smith-machine-romanian-deadlift": [
      [
        "male-Smithmachine-romanian-deadlift-side.mp4",
        "og-male-Smithmachine-romanian-deadlift-side.jpg",
      ],
      [
        "male-Smithmachine-romanian-deadlift-front.mp4",
        "og-male-Smithmachine-romanian-deadlift-front.jpg",
      ],
    ],
    "smith-machine-seated-overhead-press": [
      [
        "male-Smithmachine-seated-overhead-press-front.mp4",
        "og-male-Smithmachine-seated-overhead-press-front.jpg",
      ],
      [
        "male-Smithmachine-seated-overhead-press-side.mp4",
        "og-male-Smithmachine-seated-overhead-press-side.jpg",
      ],
    ],
    "smith-machine-split-squat": [
      [
        "male-Smithmachine-split-squat-side.mp4",
        "og-male-Smithmachine-split-squat-side.jpg",
      ],
      [
        "male-Smithmachine-split-squat-front.mp4",
        "og-male-Smithmachine-split-squat-front.jpg",
      ],
    ],
    "smith-machine-squat": [
      [
        "male-Smithmachine-squat-side.mp4",
        "og-male-Smithmachine-squat-side.jpg",
      ],
      [
        "male-Smithmachine-squat-front.mp4",
        "og-male-Smithmachine-squat-front.jpg",
      ],
    ],
    "stair-climber": [
      [
        "male-Cardio-stair-climber-side.mp4",
        "og-male-Cardio-stair-climber-side.jpg",
      ],
      [
        "male-Cardio-stair-climber-front.mp4",
        "og-male-Cardio-stair-climber-front.jpg",
      ],
    ],
    "stationary-bike": [
      [
        "male-Cardio-stationary-bike-front.mp4",
        "og-male-Cardio-stationary-bike-front.jpg",
      ],
      [
        "male-Cardio-stationary-bike-side.mp4",
        "og-male-Cardio-stationary-bike-side.jpg",
      ],
    ],
    "treadmill-jog": [
      [
        "male-Cardio-treadmill-jog-front.mp4",
        "og-male-Cardio-treadmill-jog-front.jpg",
      ],
    ],
    "treadmill-walk": [
      [
        "male-Cardio-treadmill-walk-side.mp4",
        "og-male-Cardio-treadmill-walk-side.jpg",
      ],
      [
        "male-Cardio-treadmill-walk-front.mp4",
        "og-male-Cardio-treadmill-walk-front.jpg",
      ],
    ],
  };
