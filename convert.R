
# 1. Set up the personal R package library
.libPaths("C:/Users/Sejal/Documents/R/win-library/4.6")

# 2. Load the spatial data package
library(sf)

# 3. Load the original RData file
load("maps.RData")

# 4. Check the loaded objects
print(ls())

# 5. Check the spatial object
print(class(states_sf))
print(names(states_sf))

# 6. Create output directory
dir.create(
  "reference-data/geo",
  recursive = TRUE,
  showWarnings = FALSE
)

# 7. Split "Daman and Diu" into Daman and Diu.
#    They are two separate places about 250 km apart (Daman on the mainland
#    coast south of Gujarat, Diu an island off Saurashtra), and the outputs
#    give each its own district figures. So the dashboard's India map can
#    show each one, the state layer gets them as two areas, with the outlines
#    taken from the district layer. Every other state is written unchanged.
dd <- dists_sf[dists_sf$STATE.NAME == "Daman and Diu", ]
stopifnot(nrow(dd) == 2, setequal(dd$DISTRICT.NAME, c("Daman", "Diu")))
dd_parts <- st_sf(
  STATE.NAME = dd$DISTRICT.NAME,
  AREA = dd$AREA,
  STATE.GEOM = st_geometry(dd)
)
states_out <- rbind(
  states_sf[states_sf$STATE.NAME != "Daman and Diu", c("STATE.NAME", "AREA")],
  dd_parts
)
print(states_out[states_out$STATE.NAME %in% c("Dadra and Nagar Haveli", "Daman", "Diu"), ])

# 8. Convert to GeoJSON
st_write(
  states_out,
  "reference-data/geo/states_map.geojson",
  driver = "GeoJSON",
  delete_dsn = TRUE
)

# 9. Confirmation
print("GeoJSON conversion completed!")

# 10. District boundaries (dists_sf: 735 districts, STATE.NAME + DISTRICT.NAME)
st_write(
  dists_sf,
  "reference-data/geo/districts_map.geojson",
  driver = "GeoJSON",
  delete_dsn = TRUE
)
print("District GeoJSON written!")
