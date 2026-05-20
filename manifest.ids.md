# Extensie-ID's bij `manifest.json`

`manifest.json` is strikt JSON — **geen** `//`-comments mogelijk.  
Dit bestand documenteert de ID's in `externally_connectable.ids` (regels 32–36).

| ID | Extensie | Omgeving |
|----|----------|----------|
| `ebannlcfcakhaekmbeogkphbijghepbe` | **Bricks Infused** | Edge Add-ons (store, productie) |
| `mogkemhemedhcmoopdlfdjklgjlhgmnp` | **Bricks Infused** | Dev (unpacked + `key` in Bricks-manifest) |

## Deze extensie (U-Prevent Infused)

| ID | Omgeving |
|----|----------|
| `hdneeeaikfhphigcmjcfppkclpoglhfb` | Dev (unpacked + `key` in dit manifest) |
| `pmlakmbpemkfccbhkdmcofagpipfchio` | Edge Add-ons (store, productie) |

Vóór store-upload: verwijder `mogkemhemedhcmoopdlfdjklgjlhgmnp` uit `externally_connectable.ids` (alleen `ebannlcfcakhaekmbeogkphbijghepbe` laten staan).
