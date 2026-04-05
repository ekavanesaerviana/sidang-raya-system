/// <reference path="../pb_data/types.d.ts" />
migrate((db) => {
  const collection = new Collection({
    "id": "pbc_absen_qr",
    "created": "2025-08-06 00:00:00.000Z",
    "updated": "2025-08-06 00:00:00.000Z",
    "name": "absen_qr",
    "type": "base",
    "system": false,
    "schema": [
      {
        "system": false,
        "id": "lokasi_field",
        "name": "lokasi",
        "type": "text",
        "required": true,
        "presentable": true,
        "unique": false,
        "options": {
          "min": null,
          "max": null,
          "pattern": ""
        }
      },
      {
        "system": false,
        "id": "jam_field",
        "name": "jam",
        "type": "text",
        "required": true,
        "presentable": false,
        "unique": false,
        "options": {
          "min": null,
          "max": null,
          "pattern": ""
        }
      }
    ],
    "indexes": [],
    "listRule": "",
    "viewRule": "",
    "createRule": "",
    "updateRule": "",
    "deleteRule": "",
    "options": {}
  })

  return Dao(db).saveCollection(collection)
}, (db) => {
  return Dao(db).deleteCollection("pbc_absen_qr")
})