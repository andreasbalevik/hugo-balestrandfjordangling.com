{{- with .Title }}# {{ . }}

{{ end -}}{{ with .Content }}{{ . | plainify | htmlUnescape }}

{{ end -}}
{{- range .Pages.ByTitle -}}
{{- $summary := .Summary | plainify | htmlUnescape | replaceRE `\s+` " " | chomp -}}
{{- $suffix := "" -}}
{{- if $summary }}{{ $suffix = printf ": %s" $summary }}{{ end -}}
- [{{ .Title }}]({{ .Permalink }}){{ $suffix }}
{{ end -}}