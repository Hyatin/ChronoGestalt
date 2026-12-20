export const templates = {
  "version": "synthetic-log-v2-draft.1",
  "placeholders": {
    "@ID@": "four decimal digits (0000–9999), seeded by eventId and domain",
    "@HEX@": "four upper-case hexadecimal digits, seeded independently by eventId and domain"
  },
  "richRelated": {
    "install": {
      "process": [
        "[EXTRACT] packages/core/archive_@ID@.bin",
        "[COPY] Demo/runtime/module_@HEX@.dll",
        "[EXPAND] bundle/locale/resource_@ID@.dat",
        "[WRITE] staging/components/part_@ID@.tmp",
        "[INDEX] cache/schema/entry_@HEX@.idx",
        "[PATCH] demo/widgets/asset_@ID@.pkg",
        "[UNPACK] modules/render/chunk_@ID@.arc",
        "[REGISTER] components/interface/ref_@HEX@",
        "[BUILD] cache/icons/sprite_@ID@.bin",
        "[LINK] runtime/plugins/node_@HEX@.map",
        "[MERGE] packages/shared/block_@ID@.dat",
        "[PREPARE] setup/resources/segment_@HEX@"
      ],
      "verify": [
        "[VERIFY] packages/core/runtime_@ID@.sha256",
        "[CHECK] manifest/component_@HEX@.json",
        "[HASH] staging/module_@ID@.bin",
        "[VALIDATE] bundle/locale/schema_@HEX@",
        "[CHECK] cache/catalog/entry_@ID@.idx",
        "[VERIFY] packages/fonts/face_@ID@.dat",
        "[SCAN] demo/resources/block_@HEX@",
        "[COMPARE] runtime/metadata/ref_@ID@",
        "[CHECK] archive/header_@HEX@.bin",
        "[VERIFY] modules/interface/table_@ID@",
        "[HASH] staging/assets/chunk_@HEX@.pkg",
        "[VALIDATE] setup/config/profile_@ID@"
      ],
      "load": [
        "[LOAD] runtime/modules/engine_@ID@.dll",
        "[READ] packages/core/manifest_@HEX@.json",
        "[OPEN] bundle/locale/strings_@ID@.dat",
        "[FETCH] local-cache/icons/asset_@HEX@",
        "[READ] archive/header/block_@ID@.bin",
        "[LOAD] demo/widgets/layout_@HEX@.xml",
        "[MAP] runtime/plugins/ref_@ID@.map",
        "[READ] cache/schema/record_@HEX@.idx",
        "[LOAD] resources/fonts/face_@ID@.dat",
        "[OPEN] staging/config/section_@HEX@",
        "[READ] packages/shared/chunk_@ID@.pkg",
        "[LOAD] setup/metadata/entry_@HEX@"
      ]
    },
    "generate": {
      "process": [
        "[DECODE] output/stream/segment_@ID@",
        "[BUILD] draft/section/fragment_@HEX@",
        "[ASSEMBLE] output/blocks/part_@ID@",
        "[FORMAT] preview/content/span_@HEX@",
        "[MERGE] draft/buffer/chunk_@ID@",
        "[ENCODE] output/text/segment_@HEX@.bin",
        "[COMPOSE] preview/layout/element_@ID@",
        "[PROCESS] input/context/block_@HEX@",
        "[RENDER] output/markup/node_@ID@",
        "[NORMALIZE] draft/text/token_@HEX@",
        "[PACK] stream/buffer/frame_@ID@",
        "[WRITE] preview/cache/fragment_@HEX@"
      ],
      "verify": [
        "[CHECK] output/fragment/schema_@ID@",
        "[VALIDATE] preview/markup/node_@HEX@",
        "[VERIFY] stream/buffer/frame_@ID@",
        "[CHECK] draft/text/encoding_@HEX@",
        "[SCAN] output/section/span_@ID@",
        "[COMPARE] input/metadata/ref_@HEX@",
        "[VERIFY] preview/layout/element_@ID@",
        "[CHECK] stream/chunk/header_@HEX@",
        "[VALIDATE] output/format/rule_@ID@",
        "[HASH] draft/buffer/block_@HEX@",
        "[CHECK] preview/cache/record_@ID@",
        "[VERIFY] output/metadata/entry_@HEX@"
      ],
      "load": [
        "[LOAD] input/context/fragment_@ID@",
        "[READ] prompt/sample/section_@HEX@",
        "[OPEN] preview/template/layout_@ID@",
        "[LOAD] local-cache/text/entry_@HEX@",
        "[READ] input/assets/chunk_@ID@",
        "[MAP] draft/metadata/ref_@HEX@",
        "[LOAD] output/format/rule_@ID@",
        "[READ] stream/buffer/segment_@HEX@",
        "[OPEN] preview/resources/style_@ID@",
        "[LOAD] input/schema/field_@HEX@",
        "[READ] draft/section/block_@ID@",
        "[LOAD] output/markup/node_@HEX@"
      ]
    },
    "render": {
      "process": [
        "[RENDER] scene/layer_@ID@/tile_@HEX@",
        "[ENCODE] media/buffer/frame_@ID@",
        "[BLEND] render/composite/pass_@HEX@",
        "[RASTER] scene/geometry/patch_@ID@",
        "[RESAMPLE] texture/atlas/page_@HEX@",
        "[PROCESS] media/audio/block_@ID@",
        "[COMPOSE] timeline/overlay/node_@HEX@",
        "[WRITE] preview/cache/tile_@ID@.bin",
        "[PACK] render/buffer/chunk_@HEX@",
        "[TRANSFORM] scene/mesh/vertex_@ID@",
        "[FILTER] media/pixel/region_@HEX@",
        "[BUILD] render/shader/cache_@ID@"
      ],
      "verify": [
        "[CHECK] render/buffer/frame_@ID@",
        "[VERIFY] texture/atlas/page_@HEX@",
        "[VALIDATE] scene/geometry/mesh_@ID@",
        "[CHECK] media/stream/header_@HEX@",
        "[HASH] preview/cache/tile_@ID@.bin",
        "[SCAN] timeline/overlay/node_@HEX@",
        "[VERIFY] render/shader/pass_@ID@",
        "[COMPARE] media/metadata/ref_@HEX@",
        "[CHECK] scene/layer/matrix_@ID@",
        "[VALIDATE] render/composite/block_@HEX@",
        "[VERIFY] media/audio/packet_@ID@",
        "[CHECK] texture/channel/map_@HEX@"
      ],
      "load": [
        "[LOAD] scene/geometry/mesh_@ID@",
        "[READ] media/source/frame_@HEX@",
        "[OPEN] texture/atlas/page_@ID@",
        "[LOAD] render/shader/pass_@HEX@",
        "[READ] timeline/clip/segment_@ID@",
        "[MAP] scene/layer/transform_@HEX@",
        "[LOAD] media/audio/block_@ID@",
        "[READ] preview/cache/tile_@HEX@.bin",
        "[OPEN] render/resources/material_@ID@",
        "[LOAD] texture/channel/map_@HEX@",
        "[READ] media/stream/packet_@ID@",
        "[LOAD] scene/metadata/ref_@HEX@"
      ]
    },
    "data": {
      "process": [
        "[SCAN] dataset/partition_@ID@/key_@HEX@",
        "[INDEX] records/shard/entry_@ID@",
        "[MERGE] table/batch/segment_@HEX@",
        "[NORMALIZE] dataset/column/field_@ID@",
        "[PARSE] input/records/block_@HEX@.csv",
        "[GROUP] table/keys/bucket_@ID@",
        "[WRITE] staging/rows/chunk_@HEX@.bin",
        "[MAP] dataset/schema/value_@ID@",
        "[SORT] index/shard/run_@HEX@",
        "[ENCODE] records/buffer/page_@ID@",
        "[AGGREGATE] table/group/record_@HEX@",
        "[PROCESS] input/rowset/entry_@ID@"
      ],
      "verify": [
        "[CHECK] dataset/schema/field_@ID@",
        "[VERIFY] records/shard/entry_@HEX@",
        "[VALIDATE] table/batch/row_@ID@",
        "[CHECK] input/column/type_@HEX@",
        "[HASH] staging/rows/chunk_@ID@.bin",
        "[SCAN] index/shard/key_@HEX@",
        "[COMPARE] dataset/metadata/ref_@ID@",
        "[CHECK] records/buffer/page_@HEX@",
        "[VERIFY] table/group/record_@ID@",
        "[VALIDATE] input/rowset/rule_@HEX@",
        "[CHECK] dataset/partition/block_@ID@",
        "[VERIFY] index/catalog/entry_@HEX@"
      ],
      "load": [
        "[LOAD] dataset/partition/block_@ID@",
        "[READ] records/shard/page_@HEX@",
        "[OPEN] input/rowset/batch_@ID@.csv",
        "[LOAD] table/schema/field_@HEX@",
        "[READ] index/catalog/key_@ID@",
        "[MAP] dataset/column/entry_@HEX@",
        "[LOAD] records/buffer/chunk_@ID@",
        "[READ] staging/rows/record_@HEX@",
        "[OPEN] dataset/metadata/ref_@ID@",
        "[LOAD] input/column/value_@HEX@",
        "[READ] index/shard/segment_@ID@",
        "[LOAD] table/group/bucket_@HEX@"
      ]
    }
  },
  "q18Matched": {
    "related": {
      "process": [
        "[PROC] record/rowset/column-@ID@",
        "[PROC] record/schema/fields-@ID@",
        "[PROC] tables/bucket/record-@ID@",
        "[PROC] shards/rowset/record-@ID@",
        "[PROC] lookup/record/rowset-@ID@",
        "[PROC] column/fields/values-@ID@",
        "[PROC] record/buffer/blocks-@ID@",
        "[PROC] tables/record/values-@ID@"
      ],
      "verify": [
        "[VRFY] schema/fields/values-@ID@",
        "[VRFY] record/rowset/schema-@ID@",
        "[VRFY] column/schema/fields-@ID@",
        "[VRFY] tables/record/checks-@ID@",
        "[VRFY] lookup/record/checks-@ID@",
        "[VRFY] record/buffer/checks-@ID@",
        "[VRFY] schema/record/fields-@ID@",
        "[VRFY] rowset/record/values-@ID@"
      ],
      "load": [
        "[LOAD] record/rowset/blocks-@ID@",
        "[LOAD] column/fields/values-@ID@",
        "[LOAD] tables/record/buffer-@ID@",
        "[LOAD] schema/fields/record-@ID@",
        "[LOAD] lookup/record/blocks-@ID@",
        "[LOAD] record/buffer/rowset-@ID@",
        "[LOAD] tables/rowset/column-@ID@",
        "[LOAD] schema/column/values-@ID@"
      ]
    },
    "generic": {
      "process": [
        "[PROC] object/bundle/module-@ID@",
        "[PROC] system/method/object-@ID@",
        "[PROC] module/buffer/object-@ID@",
        "[PROC] entity/signal/values-@ID@",
        "[PROC] object/stream/blocks-@ID@",
        "[PROC] module/object/values-@ID@",
        "[PROC] system/object/bundle-@ID@",
        "[PROC] entity/buffer/module-@ID@"
      ],
      "verify": [
        "[VRFY] object/bundle/checks-@ID@",
        "[VRFY] system/method/checks-@ID@",
        "[VRFY] module/buffer/checks-@ID@",
        "[VRFY] entity/signal/checks-@ID@",
        "[VRFY] object/stream/checks-@ID@",
        "[VRFY] module/object/checks-@ID@",
        "[VRFY] system/object/checks-@ID@",
        "[VRFY] entity/buffer/checks-@ID@"
      ],
      "load": [
        "[LOAD] object/bundle/module-@ID@",
        "[LOAD] system/method/object-@ID@",
        "[LOAD] module/buffer/object-@ID@",
        "[LOAD] entity/signal/values-@ID@",
        "[LOAD] object/stream/blocks-@ID@",
        "[LOAD] module/object/values-@ID@",
        "[LOAD] system/object/bundle-@ID@",
        "[LOAD] entity/buffer/module-@ID@"
      ]
    },
    "unrelated": {
      "process": [
        "[PROC] garden/flower/petals-@ID@",
        "[PROC] forest/branch/leaves-@ID@",
        "[PROC] marine/corals/fossil-@ID@",
        "[PROC] canvas/pencil/colour-@ID@",
        "[PROC] meadow/orchid/pollen-@ID@",
        "[PROC] citrus/orange/lemons-@ID@",
        "[PROC] canvas/paints/pencil-@ID@",
        "[PROC] winter/frosts/clouds-@ID@"
      ],
      "verify": [
        "[VRFY] garden/flower/pollen-@ID@",
        "[VRFY] forest/branch/leaves-@ID@",
        "[VRFY] marine/corals/pebble-@ID@",
        "[VRFY] canvas/pencil/colour-@ID@",
        "[VRFY] meadow/orchid/petals-@ID@",
        "[VRFY] citrus/orange/lemons-@ID@",
        "[VRFY] canvas/paints/colour-@ID@",
        "[VRFY] winter/clouds/forest-@ID@"
      ],
      "load": [
        "[LOAD] garden/flower/petals-@ID@",
        "[LOAD] forest/branch/leaves-@ID@",
        "[LOAD] marine/corals/fossil-@ID@",
        "[LOAD] canvas/pencil/colour-@ID@",
        "[LOAD] meadow/orchid/pollen-@ID@",
        "[LOAD] citrus/orange/lemons-@ID@",
        "[LOAD] canvas/paints/pencil-@ID@",
        "[LOAD] winter/clouds/forest-@ID@"
      ]
    }
  }
}
;
